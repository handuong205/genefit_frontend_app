import { CLOUDINARY_CONFIG, CLOUDINARY_UPLOAD_URL } from '@/config/cloudinary.config';
import {
  ALLOWED_IMAGE_FORMATS,
  CLOUDINARY_TRANSFORMATIONS,
  DEFAULT_MAX_FILE_SIZE_MB,
} from '@/constants/cloudinary/cloudinary.const';
import type {
  CloudinaryImageFile,
  CloudinaryUploadOptions,
  CloudinaryUploadResponse,
} from '@/model/cloudinary.model';

const getFileName = (file: CloudinaryImageFile) =>
  file.fileName || file.uri.split('/').pop() || `genefit-avatar-${Date.now()}.jpg`;

const getMimeType = (file: CloudinaryImageFile) => {
  if (file.type?.startsWith('image/')) return file.type;

  const extension = getFileName(file).split('.').pop()?.toLowerCase();
  if (extension === 'png') return 'image/png';
  if (extension === 'webp') return 'image/webp';
  if (extension === 'gif') return 'image/gif';

  return 'image/jpeg';
};

export const uploadImageToCloudinary = async (
  file: CloudinaryImageFile,
  options?: CloudinaryUploadOptions
): Promise<CloudinaryUploadResponse> => {
  if (!CLOUDINARY_CONFIG.cloudName || !CLOUDINARY_CONFIG.uploadPreset) {
    throw new Error('Thiếu cấu hình Cloudinary trong .env.');
  }

  const mimeType = getMimeType(file);
  const maxSizeInMB = options?.maxSizeInMB || DEFAULT_MAX_FILE_SIZE_MB;

  if (!ALLOWED_IMAGE_FORMATS.includes(mimeType)) {
    throw new Error('Định dạng ảnh không hợp lệ. Vui lòng chọn JPG, PNG, WebP hoặc GIF.');
  }

  if (file.fileSize && file.fileSize / (1024 * 1024) > maxSizeInMB) {
    throw new Error(`Kích thước ảnh vượt quá ${maxSizeInMB}MB.`);
  }

  const formData = new FormData();
  formData.append('file', {
    uri: file.uri,
    name: getFileName(file),
    type: mimeType,
  } as unknown as Blob);
  formData.append('upload_preset', CLOUDINARY_CONFIG.uploadPreset);

  if (options?.folder) formData.append('folder', options.folder);
  if (options?.tags?.length) formData.append('tags', options.tags.join(','));

  if (options?.autoOptimize !== false) {
    formData.append('quality', String(options?.quality || 'auto'));
    formData.append('fetch_format', 'auto');
  }

  if (options?.transformation) {
    formData.append('transformation', options.transformation);
  }

  const response = await fetch(CLOUDINARY_UPLOAD_URL, {
    method: 'POST',
    body: formData,
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error?.message || 'Upload ảnh thất bại.');
  }

  return data as CloudinaryUploadResponse;
};

export const getTransformedImageUrl = (publicId: string, transformation: string): string =>
  `https://res.cloudinary.com/${CLOUDINARY_CONFIG.cloudName}/image/upload/${transformation}/${publicId}`;

export const toAvatarImageUrl = (response: CloudinaryUploadResponse) =>
  getTransformedImageUrl(response.public_id, CLOUDINARY_TRANSFORMATIONS.avatar);
