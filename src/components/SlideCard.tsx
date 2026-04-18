import React, { useState, memo } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { X, Eye, GripVertical, ImageIcon, CheckCircle2, RefreshCw } from 'lucide-react';
import { cn } from '../utils/cn';
import { Slide } from '../types';
import { ImageUploader } from './ImageUploader';
import { useImageUpload } from '../hooks/useImageUpload';
import { useSlideStore } from '../store/slideStore';

interface SlideCardProps {
  slide: Slide;
  onPreview: (slide: Slide) => void;
}

export const SlideCard = memo(function SlideCard({ slide, onPreview }: SlideCardProps) {
  const { clearSlide } = useSlideStore();
  const { uploadImage, isUploading } = useImageUpload();
  const [isHovered, setIsHovered] = useState(false);

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: slide.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const handleFileAccepted = async (file: File) => {
    await uploadImage(file, slide.id);
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    clearSlide(slide.id);
  };

  const handlePreview = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (slide.uploaded) onPreview(slide);
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        'relative flex flex-col rounded-2xl border-2 bg-white dark:bg-gray-900 transition-all duration-200 overflow-hidden group',
        'aspect-square',
        slide.uploaded
          ? 'border-green-300 dark:border-green-700 shadow-sm shadow-green-100 dark:shadow-green-900/20'
          : 'border-dashed border-gray-200 dark:border-gray-700 hover:border-blue-300 dark:hover:border-blue-600',
        isDragging
          ? 'opacity-50 scale-95 shadow-2xl z-50'
          : 'hover:shadow-md',
        isUploading && 'pointer-events-none opacity-70'
      )}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Slide number badge */}
      <div className={cn(
        'absolute top-2 left-2 z-10 flex h-6 min-w-[1.5rem] items-center justify-center rounded-md px-1.5 text-xs font-bold transition-all',
        slide.uploaded
          ? 'bg-green-500 text-white shadow-sm'
          : 'bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-400'
      )}>
        {slide.index}
      </div>

      {/* Drag handle */}
      <div
        {...attributes}
        {...listeners}
        className={cn(
          'absolute top-2 right-2 z-10 cursor-grab rounded-md p-1 transition-all duration-150',
          'text-gray-300 dark:text-gray-600 hover:text-gray-500 dark:hover:text-gray-400',
          'opacity-0 group-hover:opacity-100',
          isDragging && 'cursor-grabbing'
        )}
        aria-label="Drag to reorder"
      >
        <GripVertical className="h-4 w-4" />
      </div>

      {/* Uploaded state */}
      {slide.uploaded && slide.preview ? (
        <div className="relative flex-1 w-full overflow-hidden">
          <img
            src={slide.preview}
            alt={`Slide ${slide.index}`}
            className="h-full w-full object-cover"
            loading="lazy"
          />

          {/* Overlay on hover */}
          <div className={cn(
            'absolute inset-0 flex items-center justify-center gap-2 bg-black/50 transition-all duration-200',
            isHovered ? 'opacity-100' : 'opacity-0'
          )}>
            <button
              onClick={handlePreview}
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl bg-white/90 text-gray-800 hover:bg-white transition-colors shadow-md"
              aria-label="Preview image"
            >
              <Eye className="h-4 w-4" />
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                // Trigger file input click via the dropzone
                const input = document.querySelector(`#replace-${slide.id}`) as HTMLInputElement;
                input?.click();
              }}
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl bg-white/90 text-gray-800 hover:bg-white transition-colors shadow-md"
              aria-label="Replace image"
            >
              <RefreshCw className="h-4 w-4" />
            </button>
            <button
              onClick={handleClear}
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl bg-red-500/90 text-white hover:bg-red-600 transition-colors shadow-md"
              aria-label="Remove image"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Uploaded checkmark */}
          <div className="absolute bottom-2 right-2">
            <CheckCircle2 className="h-4 w-4 text-green-400 drop-shadow-md" />
          </div>

          {/* Hidden replace input */}
          <input
            id={`replace-${slide.id}`}
            type="file"
            accept="image/jpeg,image/jpg,image/png,image/webp,image/gif"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) handleFileAccepted(f);
              e.target.value = '';
            }}
          />
        </div>
      ) : (
        /* Empty state */
        <div className="flex-1 relative flex flex-col items-center justify-center">
          {isUploading ? (
            <div className="flex flex-col items-center gap-2 p-4">
              <div className="h-6 w-6 animate-spin rounded-full border-2 border-blue-500 border-t-transparent" />
              <span className="text-xs text-blue-500 font-medium">Uploading...</span>
            </div>
          ) : (
            <>
              <div className="flex flex-col items-center gap-1 text-gray-300 dark:text-gray-600 mb-2 pointer-events-none">
                {/* <ImageIcon className="h-8 w-8" /> */}
                <span className="text-[10px] font-medium uppercase tracking-wider"></span>
              </div>
              <ImageUploader
                onFileAccepted={handleFileAccepted}
                isUploading={isUploading}
                compact
              />
            </>
          )}
        </div>
      )}
    </div>
  );
});
