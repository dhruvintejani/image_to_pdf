import imageCompression from 'browser-image-compression';
import { Quality } from '../types';

const COMPRESSION_THRESHOLD_BYTES = 2 * 1024 * 1024; // 2MB

const qualityOptions: Record<Quality, { maxSizeMB: number; maxWidthOrHeight: number; quality: number }> = {
  low: { maxSizeMB: 0.5, maxWidthOrHeight: 1280, quality: 0.6 },
  medium: { maxSizeMB: 1, maxWidthOrHeight: 1920, quality: 0.8 },
  high: { maxSizeMB: 2, maxWidthOrHeight: 2560, quality: 0.92 },
};

export async function compressImage(
  file: File,
  quality: Quality = 'medium'
): Promise<File> {
  if (file.size <= COMPRESSION_THRESHOLD_BYTES) {
    return file;
  }

  const options = qualityOptions[quality];

  try {
    const compressed = await imageCompression(file, {
      maxSizeMB: options.maxSizeMB,
      maxWidthOrHeight: options.maxWidthOrHeight,
      useWebWorker: true,
      initialQuality: options.quality,
      fileType: file.type as 'image/jpeg' | 'image/png' | 'image/webp',
    });
    return compressed;
  } catch (error) {
    console.warn('Image compression failed, using original:', error);
    return file;
  }
}

export function fileToDataURL(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export function getImageDimensions(dataUrl: string): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve({ width: img.naturalWidth, height: img.naturalHeight });
    img.onerror = reject;
    img.src = dataUrl;
  });
}
