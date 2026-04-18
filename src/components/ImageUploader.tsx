import { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, ImageIcon, Loader2 } from 'lucide-react';
import { cn } from '../utils/cn';
import { ACCEPTED_EXTENSIONS } from '../utils/validators';

interface ImageUploaderProps {
  onFileAccepted: (file: File) => void;
  isUploading?: boolean;
  className?: string;
  compact?: boolean;
}

export function ImageUploader({
  onFileAccepted,
  isUploading = false,
  className,
  compact = false,
}: ImageUploaderProps) {
  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      if (acceptedFiles.length > 0) {
        onFileAccepted(acceptedFiles[0]);
      }
    },
    [onFileAccepted]
  );

  const { getRootProps, getInputProps, isDragActive, isDragReject } = useDropzone({
    onDrop,
    accept: {
      'image/jpeg': ['.jpg', '.jpeg'],
      'image/png': ['.png'],
      'image/webp': ['.webp'],
      'image/gif': ['.gif'],
    },
    maxFiles: 1,
    maxSize: 10 * 1024 * 1024,
    disabled: isUploading,
  });

  if (compact) {
    return (
      <div
        {...getRootProps()}
        className={cn(
          'absolute inset-0 flex cursor-pointer flex-col items-center justify-center gap-2',
          'transition-all duration-200',
          isUploading && 'cursor-not-allowed',
          className
        )}
      >
        <input {...getInputProps()} aria-label="Upload image" />
        {isUploading ? (
          <div className="flex flex-col items-center gap-2">
            <Loader2 className="h-6 w-6 animate-spin text-blue-500" />
            <span className="text-xs text-blue-500 font-medium">Uploading...</span>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-1.5 text-gray-400 dark:text-gray-500">
            {isDragActive ? (
              <>
                <div className="rounded-full bg-blue-100 dark:bg-blue-900/40 p-2">
                  <Upload className="h-5 w-5 text-blue-500" />
                </div>
                <span className="text-xs font-medium text-blue-500">Drop here</span>
              </>
            ) : (
              <>
                <div className="rounded-full bg-gray-100 dark:bg-gray-700/60 p-2 group-hover:bg-blue-100 dark:group-hover:bg-blue-900/40 transition-colors">
                  <ImageIcon className="h-5 w-5 group-hover:text-blue-500 transition-colors" />
                </div>
                <span className="text-xs font-medium group-hover:text-blue-500 transition-colors">
                  Upload
                </span>
              </>
            )}
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      {...getRootProps()}
      className={cn(
        'flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-8 text-center transition-all duration-200',
        isDragActive && !isDragReject
          ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20 scale-[1.02]'
          : isDragReject
          ? 'border-red-500 bg-red-50 dark:bg-red-900/20'
          : 'border-gray-300 dark:border-gray-600 hover:border-blue-400 dark:hover:border-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/10',
        isUploading && 'opacity-50 cursor-not-allowed pointer-events-none',
        className
      )}
    >
      <input {...getInputProps()} aria-label="Upload image dropzone" />

      <div className={cn(
        'mb-4 flex h-14 w-14 items-center justify-center rounded-2xl transition-colors',
        isDragActive && !isDragReject
          ? 'bg-blue-100 dark:bg-blue-900/50'
          : isDragReject
          ? 'bg-red-100 dark:bg-red-900/50'
          : 'bg-gray-100 dark:bg-gray-800'
      )}>
        {isUploading ? (
          <Loader2 className="h-7 w-7 animate-spin text-blue-500" />
        ) : (
          <Upload className={cn(
            'h-7 w-7 transition-colors',
            isDragActive && !isDragReject ? 'text-blue-500' : isDragReject ? 'text-red-500' : 'text-gray-400'
          )} />
        )}
      </div>

      {isDragActive && !isDragReject ? (
        <p className="text-base font-semibold text-blue-600 dark:text-blue-400">
          Drop your image here!
        </p>
      ) : isDragReject ? (
        <p className="text-base font-semibold text-red-600">Invalid file type</p>
      ) : isUploading ? (
        <p className="text-base font-semibold text-blue-600 dark:text-blue-400">
          Processing image...
        </p>
      ) : (
        <>
          <p className="text-base font-semibold text-gray-700 dark:text-gray-300">
            Drag & drop or{' '}
            <span className="text-blue-600 dark:text-blue-400 underline underline-offset-2">
              click to upload
            </span>
          </p>
          <p className="mt-1.5 text-sm text-gray-500 dark:text-gray-400">
            {ACCEPTED_EXTENSIONS.join(', ')} · Max 10MB per image
          </p>
        </>
      )}
    </div>
  );
}
