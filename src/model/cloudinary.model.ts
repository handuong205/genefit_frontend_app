export interface CloudinaryUploadResponse {
  public_id: string;
  secure_url: string;
  url: string;
  format: string;
  width: number;
  height: number;
  bytes: number;
}

export interface CloudinaryUploadOptions {
  folder?: string;
  tags?: string[];
  maxSizeInMB?: number;
  transformation?: string;
  quality?: string | number;
  autoOptimize?: boolean;
}

export interface CloudinaryImageFile {
  uri: string;
  fileName?: string | null;
  type?: string | null;
  fileSize?: number | null;
}
