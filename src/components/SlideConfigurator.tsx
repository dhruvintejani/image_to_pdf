import React, { useState, useCallback } from 'react';
import { Layers, AlertTriangle, ChevronUp, ChevronDown } from 'lucide-react';
import { Button } from './ui/Button';
import { useSlideStore } from '../store/slideStore';
import { cn } from '../utils/cn';

export function SlideConfigurator() {
  const { totalSlides, setTotalSlides, slides, getUploadedCount } = useSlideStore();
  const [inputValue, setInputValue] = useState(String(totalSlides));
  const [showWarning, setShowWarning] = useState(false);
  const [pendingCount, setPendingCount] = useState<number | null>(null);

  const uploadedCount = getUploadedCount();

  const handleApply = useCallback(
    (count: number) => {
      const clamped = Math.max(1, Math.min(100, count));
      const wouldRemoveUploaded =
        clamped < slides.length &&
        slides.slice(clamped).some((s) => s.uploaded);

      if (wouldRemoveUploaded) {
        setPendingCount(clamped);
        setShowWarning(true);
        return;
      }

      setTotalSlides(clamped);
      setInputValue(String(clamped));
    },
    [slides, setTotalSlides]
  );

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setInputValue(val);
  };

  const handleInputBlur = () => {
    const num = parseInt(inputValue, 10);
    if (!isNaN(num)) {
      handleApply(num);
    } else {
      setInputValue(String(totalSlides));
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      const num = parseInt(inputValue, 10);
      if (!isNaN(num)) handleApply(num);
    }
  };

  const increment = () => {
    const next = Math.min(100, totalSlides + 1);
    setTotalSlides(next);
    setInputValue(String(next));
  };

  const decrement = () => {
    const next = Math.max(1, totalSlides - 1);
    handleApply(next);
    if (!showWarning) setInputValue(String(next));
  };

  const confirmWarning = () => {
    if (pendingCount !== null) {
      setTotalSlides(pendingCount);
      setInputValue(String(pendingCount));
    }
    setShowWarning(false);
    setPendingCount(null);
  };

  const cancelWarning = () => {
    setShowWarning(false);
    setPendingCount(null);
    setInputValue(String(totalSlides));
  };

  const presets = [6, 10, 20, 30, 50, 100];

  return (
    <div className="rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 p-5 shadow-sm">
      <div className="flex items-center gap-2 mb-4">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-100 dark:bg-blue-900/40">
          <Layers className="h-4 w-4 text-blue-600 dark:text-blue-400" />
        </div>
        <h2 className="font-semibold text-gray-900 dark:text-white text-sm">Slide Count</h2>
      </div>

      {/* Number Input with spinner */}
      <div className="flex items-center gap-3 mb-4">
        <div className="relative flex items-center flex-1">
          <input
            type="number"
            min={1}
            max={100}
            value={inputValue}
            onChange={handleInputChange}
            onBlur={handleInputBlur}
            onKeyDown={handleKeyDown}
            aria-label="Number of slides"
            className={cn(
              'w-full rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800',
              'px-4 py-2.5 pr-10 text-sm text-gray-900 dark:text-gray-100 font-medium',
              'focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 focus:border-transparent',
              'transition-colors [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none'
            )}
          />
          <div className="absolute right-1 flex flex-col">
            <button
              onClick={increment}
              aria-label="Increase slides"
              className="flex h-5 w-7 items-center justify-center rounded-t-md text-gray-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/30 dark:hover:text-blue-400 transition-colors"
            >
              <ChevronUp className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={decrement}
              aria-label="Decrease slides"
              className="flex h-5 w-7 items-center justify-center rounded-b-md text-gray-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/30 dark:hover:text-blue-400 transition-colors"
            >
              <ChevronDown className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
        <span className="text-xs text-gray-500 dark:text-gray-400 whitespace-nowrap">slides</span>
      </div>

      {/* Quick presets */}
      <div className="flex flex-wrap gap-1.5 mb-4">
        {presets.map((preset) => (
          <button
            key={preset}
            onClick={() => {
              setInputValue(String(preset));
              handleApply(preset);
            }}
            className={cn(
              'px-2.5 py-1 rounded-lg text-xs font-medium transition-all duration-150',
              totalSlides === preset
                ? 'bg-blue-600 text-white shadow-sm'
                : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-blue-100 dark:hover:bg-blue-900/30 hover:text-blue-600 dark:hover:text-blue-400'
            )}
          >
            {preset}
          </button>
        ))}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-2">
        <div className="rounded-lg bg-gray-50 dark:bg-gray-800 px-3 py-2">
          <p className="text-xs text-gray-500 dark:text-gray-400">Total Slides</p>
          <p className="text-lg font-bold text-gray-900 dark:text-white">{totalSlides}</p>
        </div>
        <div className="rounded-lg bg-green-50 dark:bg-green-900/20 px-3 py-2">
          <p className="text-xs text-green-600 dark:text-green-400">Uploaded</p>
          <p className="text-lg font-bold text-green-700 dark:text-green-400">{uploadedCount}</p>
        </div>
      </div>

      {/* Warning Dialog */}
      {showWarning && (
        <div className="mt-4 rounded-xl border border-amber-200 dark:border-amber-700/50 bg-amber-50 dark:bg-amber-900/20 p-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 text-amber-500 flex-shrink-0 mt-0.5" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-amber-800 dark:text-amber-300">
                Warning: Uploaded images will be lost
              </p>
              <p className="text-xs text-amber-600 dark:text-amber-400 mt-1">
                Reducing to {pendingCount} slides will remove uploaded images in the last{' '}
                {slides.length - (pendingCount ?? 0)} slides.
              </p>
              <div className="flex gap-2 mt-3">
                <Button
                  variant="danger"
                  size="sm"
                  onClick={confirmWarning}
                  className="text-xs"
                >
                  Confirm
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={cancelWarning}
                  className="text-xs"
                >
                  Cancel
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
