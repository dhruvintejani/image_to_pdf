import { useState } from 'react';
import { X, ChevronLeft, ChevronRight, ZoomIn, ZoomOut, RotateCw, Download } from 'lucide-react';
import { Slide } from '../types';
import { cn } from '../utils/cn';

interface PreviewModalProps {
  slide: Slide | null;
  slides: Slide[];
  onClose: () => void;
  onNavigate: (slide: Slide) => void;
}

export function PreviewModal({ slide, slides, onClose, onNavigate }: PreviewModalProps) {
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);

  if (!slide || !slide.preview) return null;

  const uploadedSlides = slides.filter((s) => s.uploaded && s.preview);
  const currentIndex = uploadedSlides.findIndex((s) => s.id === slide.id);

  const hasPrev = currentIndex > 0;
  const hasNext = currentIndex < uploadedSlides.length - 1;

  const goPrev = () => {
    if (hasPrev) {
      setZoom(1);
      setRotation(0);
      onNavigate(uploadedSlides[currentIndex - 1]);
    }
  };

  const goNext = () => {
    if (hasNext) {
      setZoom(1);
      setRotation(0);
      onNavigate(uploadedSlides[currentIndex + 1]);
    }
  };

  const handleDownload = () => {
    if (!slide.preview) return;
    const a = document.createElement('a');
    a.href = slide.preview;
    a.download = slide.image?.name ?? `slide-${slide.index}.jpg`;
    a.click();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowLeft') goPrev();
    if (e.key === 'ArrowRight') goNext();
    if (e.key === 'Escape') onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-sm"
      onKeyDown={handleKeyDown}
      tabIndex={0}
      role="dialog"
      aria-modal="true"
      aria-label={`Preview slide ${slide.index}`}
    >
      {/* Close button */}
      <button
        onClick={onClose}
        className="absolute top-4 right-4 z-10 flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-white hover:bg-white/20 transition-colors"
        aria-label="Close preview"
      >
        <X className="h-5 w-5" />
      </button>

      {/* Top toolbar */}
      <div className="absolute top-4 left-1/2 -translate-x-1/2 z-10 flex items-center gap-2 rounded-2xl bg-white/10 backdrop-blur-md px-4 py-2 border border-white/20">
        <span className="text-white/60 text-sm font-medium">Slide {slide.index}</span>
        <span className="text-white/30">·</span>
        <span className="text-white/60 text-sm">
          {currentIndex + 1} / {uploadedSlides.length}
        </span>

        <div className="mx-2 h-4 w-px bg-white/20" />

        <button
          onClick={() => setZoom((z) => Math.max(0.25, z - 0.25))}
          className="flex h-7 w-7 items-center justify-center rounded-lg text-white/70 hover:text-white hover:bg-white/10 transition-colors"
          aria-label="Zoom out"
        >
          <ZoomOut className="h-4 w-4" />
        </button>
        <span className="text-white/70 text-xs font-mono w-10 text-center">
          {Math.round(zoom * 100)}%
        </span>
        <button
          onClick={() => setZoom((z) => Math.min(4, z + 0.25))}
          className="flex h-7 w-7 items-center justify-center rounded-lg text-white/70 hover:text-white hover:bg-white/10 transition-colors"
          aria-label="Zoom in"
        >
          <ZoomIn className="h-4 w-4" />
        </button>

        <div className="mx-2 h-4 w-px bg-white/20" />

        <button
          onClick={() => setRotation((r) => (r + 90) % 360)}
          className="flex h-7 w-7 items-center justify-center rounded-lg text-white/70 hover:text-white hover:bg-white/10 transition-colors"
          aria-label="Rotate"
        >
          <RotateCw className="h-4 w-4" />
        </button>
        <button
          onClick={handleDownload}
          className="flex h-7 w-7 items-center justify-center rounded-lg text-white/70 hover:text-white hover:bg-white/10 transition-colors"
          aria-label="Download image"
        >
          <Download className="h-4 w-4" />
        </button>
      </div>

      {/* Prev button */}
      <button
        onClick={goPrev}
        disabled={!hasPrev}
        className={cn(
          'absolute left-4 top-1/2 -translate-y-1/2 z-10 flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 text-white transition-all',
          hasPrev ? 'hover:bg-white/20 cursor-pointer' : 'opacity-30 cursor-not-allowed'
        )}
        aria-label="Previous slide"
      >
        <ChevronLeft className="h-6 w-6" />
      </button>

      {/* Image */}
      <div className="flex items-center justify-center w-full h-full p-20 overflow-auto">
        <img
          src={slide.preview}
          alt={`Slide ${slide.index}`}
          className="max-h-full rounded-xl shadow-2xl object-contain transition-transform duration-200"
          style={{
            transform: `scale(${zoom}) rotate(${rotation}deg)`,
            transformOrigin: 'center center',
          }}
          draggable={false}
        />
      </div>

      {/* Next button */}
      <button
        onClick={goNext}
        disabled={!hasNext}
        className={cn(
          'absolute right-4 top-1/2 -translate-y-1/2 z-10 flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 text-white transition-all',
          hasNext ? 'hover:bg-white/20 cursor-pointer' : 'opacity-30 cursor-not-allowed'
        )}
        aria-label="Next slide"
      >
        <ChevronRight className="h-6 w-6" />
      </button>

      {/* Bottom thumbnails strip */}
      {uploadedSlides.length > 1 && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 flex items-center gap-2 rounded-2xl bg-white/10 backdrop-blur-md px-3 py-2 border border-white/20 max-w-[min(90vw,600px)] overflow-x-auto">
          {uploadedSlides.map((s, i) => (
            <button
              key={s.id}
              onClick={() => {
                setZoom(1);
                setRotation(0);
                onNavigate(s);
              }}
              className={cn(
                'flex-shrink-0 h-10 w-10 rounded-lg overflow-hidden border-2 transition-all',
                s.id === slide.id
                  ? 'border-blue-400 scale-110 shadow-lg'
                  : 'border-white/20 opacity-60 hover:opacity-100 hover:border-white/50'
              )}
              aria-label={`Go to slide ${s.index}`}
            >
              {s.preview && (
                <img
                  src={s.preview}
                  alt={`Thumbnail ${i + 1}`}
                  className="h-full w-full object-cover"
                />
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
