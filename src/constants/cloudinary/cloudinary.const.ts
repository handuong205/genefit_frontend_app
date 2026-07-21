export const CLOUDINARY_TRANSFORMATIONS = {
  avatar: 'w_200,h_200,c_fill,g_face,r_max,q_auto,f_auto',
} as const;

export const ALLOWED_IMAGE_FORMATS = [
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
];

export const DEFAULT_MAX_FILE_SIZE_MB = 5;
