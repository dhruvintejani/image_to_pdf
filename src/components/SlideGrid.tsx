import { useMemo } from 'react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  sortableKeyboardCoordinates,
  rectSortingStrategy,
} from '@dnd-kit/sortable';
import { LayoutGrid, List, ImageIcon, Trash2 } from 'lucide-react';
import { SlideCard } from './SlideCard';
import { useSlideStore } from '../store/slideStore';
import { Slide } from '../types';
import { Button } from './ui/Button';
import { cn } from '../utils/cn';

interface SlideGridProps {
  onPreview: (slide: Slide) => void;
}

export function SlideGrid({ onPreview }: SlideGridProps) {
  const { slides, viewMode, setViewMode, reorderSlides, clearAllSlides, getUploadedCount } =
    useSlideStore();

  const uploadedCount = getUploadedCount();

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const slideIds = useMemo(() => slides.map((s) => s.id), [slides]);

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      const fromIndex = slides.findIndex((s) => s.id === active.id);
      const toIndex = slides.findIndex((s) => s.id === over.id);
      reorderSlides(fromIndex, toIndex);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Toolbar */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-2">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            <span className="font-semibold text-gray-900 dark:text-white">{slides.length}</span>{' '}
            slides ·{' '}
            <span className="font-semibold text-green-600 dark:text-green-400">
              {uploadedCount}
            </span>{' '}
            uploaded
          </p>
        </div>

        <div className="flex items-center gap-2">
          {uploadedCount > 0 && (
            <Button
              variant="ghost"
              size="sm"
              leftIcon={<Trash2 className="h-3.5 w-3.5" />}
              onClick={clearAllSlides}
              className="text-red-500 cursor-pointer hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 text-xs"
            >
              Clear All
            </Button>
          )}
          <div className="flex items-center rounded-xl border border-gray-200 dark:border-gray-700 p-0.5 bg-gray-50 dark:bg-gray-800">
            <button
              onClick={() => setViewMode('grid')}
              className={cn(
                'flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg transition-all',
                viewMode === 'grid'
                  ? 'bg-white dark:bg-gray-700 text-blue-600 shadow-sm'
                  : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'
              )}
              aria-label="Grid view"
            >
              <LayoutGrid className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={cn(
                'flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg transition-all',
                viewMode === 'list'
                  ? 'bg-white dark:bg-gray-700 text-blue-600 shadow-sm'
                  : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'
              )}
              aria-label="List view"
            >
              <List className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Empty state (if 0 slides somehow) */}
      {slides.length === 0 && (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gray-100 dark:bg-gray-800">
            <ImageIcon className="h-8 w-8 text-gray-400" />
          </div>
          <h3 className="text-base font-semibold text-gray-700 dark:text-gray-300">No slides yet</h3>
          <p className="mt-1 text-sm text-gray-500">Set a slide count above to get started</p>
        </div>
      )}

      {/* Slide grid/list */}
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={slideIds} strategy={rectSortingStrategy}>
          <div
            className={cn(
              viewMode === 'grid'
                ? 'grid gap-3 grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6'
                : 'flex flex-col gap-2'
            )}
          >
            {viewMode === 'grid'
              ? slides.map((slide) => (
                  <SlideCard key={slide.id} slide={slide} onPreview={onPreview} />
                ))
              : slides.map((slide) => (
                  <SlideListItem key={slide.id} slide={slide} onPreview={onPreview} />
                ))}
          </div>
        </SortableContext>
      </DndContext>
    </div>
  );
}

// ── List view item ────────────────────────────────────────
import { SlideListItemCard } from './SlideListItem';
function SlideListItem({ slide, onPreview }: { slide: Slide; onPreview: (s: Slide) => void }) {
  return <SlideListItemCard slide={slide} onPreview={onPreview} />;
}
