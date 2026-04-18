import { memo } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { X, Eye, GripVertical, ImageIcon, CheckCircle2, RefreshCw } from 'lucide-react';
import { cn } from '../utils/cn';
import { Slide } from '../types';
import { useImageUpload } from '../hooks/useImageUpload';
import { useSlideStore } from '../store/slideStore';

interface SlideListItemCardProps {
  slide: Slide;
  onPreview: (slide: Slide) => void;
}

export const SlideListItemCard = memo(function SlideListItemCard({
  slide,
  onPreview,
}: SlideListItemCardProps) {
  const { clearSlide } = useSlideStore();
  const { uploadImage, isUploading } = useImageUpload();

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: slide.id,
  });

  const style = { transform: CSS.Transform.toString(transform), transition };

  const handleFileAccepted = async (file: File) => {
    await uploadImage(file, slide.id);
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        'flex items-center gap-3 rounded-xl border bg-white dark:bg-gray-900 p-3 transition-all',
        slide.uploaded
          ? 'border-green-200 dark:border-green-800 shadow-sm'
          : 'border-gray-200 dark:border-gray-700 hover:border-blue-300 dark:hover:border-blue-600',
        isDragging ? 'opacity-50 scale-98 shadow-xl z-50' : 'hover:shadow-sm'
      )}
    >
      {/* Drag handle */}
      <div
        {...attributes}
        {...listeners}
        className="cursor-grab text-gray-300 dark:text-gray-600 hover:text-gray-500 flex-shrink-0"
      >
        <GripVertical className="h-4 w-4" />
      </div>

      {/* Slide number */}
      <div
        className={cn(
          'flex h-7 min-w-[1.75rem] items-center justify-center rounded-lg px-1.5 text-xs font-bold flex-shrink-0',
          slide.uploaded
            ? 'bg-green-500 text-white'
            : 'bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400'
        )}
      >
        {slide.index}
      </div>

      {/* Thumbnail */}
      <div className="h-12 w-12 flex-shrink-0 overflow-hidden rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800">
        {slide.preview ? (
          <img src={slide.preview} alt={`Slide ${slide.index}`} className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full items-center justify-center">
            <ImageIcon className="h-5 w-5 text-gray-300 dark:text-gray-600" />
          </div>
        )}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-gray-700 dark:text-gray-300 truncate">
          {slide.uploaded
            ? slide.image?.name ?? `Slide ${slide.index}`
            : `Slide ${slide.index} — Empty`}
        </p>
        {slide.image && (
          <p className="text-xs text-gray-400 dark:text-gray-500">
            {(slide.image.size / (1024 * 1024)).toFixed(2)} MB
            {slide.compressed && (
              <span className="ml-1.5 rounded-full bg-green-100 dark:bg-green-900/30 px-1.5 py-0.5 text-green-600 dark:text-green-400 text-[10px] font-medium">
                compressed
              </span>
            )}
          </p>
        )}
      </div>

      {/* Status */}
      {slide.uploaded && (
        <CheckCircle2 className="h-4 w-4 text-green-500 flex-shrink-0" />
      )}

      {/* Actions */}
      <div className="flex items-center gap-1 flex-shrink-0">
        {slide.uploaded ? (
          <>
            <button
              onClick={() => onPreview(slide)}
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors"
              aria-label="Preview"
            >
              <Eye className="h-4 w-4" />
            </button>
            <label
              htmlFor={`list-replace-${slide.id}`}
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-gray-400 hover:text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-900/20 transition-colors"
              aria-label="Replace"
            >
              <RefreshCw className="h-4 w-4" />
              <input
                id={`list-replace-${slide.id}`}
                type="file"
                accept="image/jpeg,image/jpg,image/png,image/webp,image/gif"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleFileAccepted(f);
                  e.target.value = '';
                }}
              />
            </label>
            <button
              onClick={() => clearSlide(slide.id)}
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
              aria-label="Remove"
            >
              <X className="h-4 w-4" />
            </button>
          </>
        ) : (
          <label
            htmlFor={`list-upload-${slide.id}`}
            className={cn(
              'flex h-8 items-center gap-1.5 rounded-lg px-3 text-xs font-medium cursor-pointer transition-colors',
              'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900/40',
              isUploading && 'opacity-50 pointer-events-none'
            )}
          >
            {isUploading ? 'Uploading...' : 'Upload'}
            <input
              id={`list-upload-${slide.id}`}
              type="file"
              accept="image/jpeg,image/jpg,image/png,image/webp,image/gif"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleFileAccepted(f);
                e.target.value = '';
              }}
              disabled={isUploading}
            />
          </label>
        )}
      </div>
    </div>
  );
});
