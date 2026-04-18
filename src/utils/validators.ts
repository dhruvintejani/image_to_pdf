import { UploadError } from '../types';

export const ACCEPTED_FORMATS = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'];
export const ACCEPTED_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp', '.gif'];
export const MAX_FILE_SIZE_MB = 10;
export const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;

export function validateFile(file: File): UploadError | null {
  if (!ACCEPTED_FORMATS.includes(file.type)) {
    return {
      type: 'format',
      message: `Invalid file format. Accepted formats: JPG, JPEG, PNG, WEBP, GIF`,
    };
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    const sizeMB = (file.size / (1024 * 1024)).toFixed(1);
    return {
      type: 'size',
      message: `File size (${sizeMB}MB) exceeds the maximum allowed size of ${MAX_FILE_SIZE_MB}MB`,
    };
  }

  return null;
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
