import { useState, useCallback } from 'react';
import { toast } from 'sonner';
import { validateFile } from '../utils/validators';
import { compressImage, fileToDataURL } from '../utils/imageCompression';
import { useSlideStore } from '../store/slideStore';

interface UseImageUploadReturn {
  isUploading: boolean;
  uploadImage: (file: File, slideId: string) => Promise<void>;
}

export function useImageUpload(): UseImageUploadReturn {
  const [isUploading, setIsUploading] = useState(false);
  const { updateSlide, pdfSettings } = useSlideStore();

  const uploadImage = useCallback(
    async (file: File, slideId: string) => {
      const error = validateFile(file);
      if (error) {
        toast.error(error.message);
        return;
      }

      setIsUploading(true);

      try {
        const compressed = await compressImage(file, pdfSettings.quality);
        const preview = await fileToDataURL(compressed);
        const wasCompressed = compressed.size < file.size;

        updateSlide(slideId, {
          image: compressed,
          preview,
          uploaded: true,
          compressed: wasCompressed,
        });

        if (wasCompressed) {
          const originalMB = (file.size / (1024 * 1024)).toFixed(1);
          const newMB = (compressed.size / (1024 * 1024)).toFixed(1);
          toast.success(`Image uploaded & compressed (${originalMB}MB → ${newMB}MB)`);
        } else {
          toast.success('Image uploaded successfully!');
        }
      } catch (err) {
        console.error('Upload failed:', err);
        toast.error('Failed to upload image. Please try again.');
      } finally {
        setIsUploading(false);
      }
    },
    [updateSlide, pdfSettings.quality]
  );

  return { isUploading, uploadImage };
}
