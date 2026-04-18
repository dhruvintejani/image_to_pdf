import { useState } from 'react';
import {
  FileText,
  Maximize2,
  LayoutTemplate,
  Sparkles,
  Loader2,
  Download,
  ChevronRight,
} from 'lucide-react';
import { Modal } from './ui/Modal';
import { Button } from './ui/Button';
import { useSlideStore } from '../store/slideStore';
import { PDFSettings, PageSize, Orientation, ImageFit, Quality } from '../types';
import { cn } from '../utils/cn';

interface PDFSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onGenerate: () => void;
  isGenerating: boolean;
  progress: number;
}

function OptionCard<T extends string>({
  value,
  current,
  onClick,
  label,
  description,
  icon,
}: {
  value: T;
  current: T;
  onClick: (v: T) => void;
  label: string;
  description?: string;
  icon?: React.ReactNode;
}) {
  const selected = value === current;
  return (
    <button
      onClick={() => onClick(value)}
      className={cn(
        'flex flex-col items-start gap-1 cursor-pointer rounded-xl border-2 p-3 text-left transition-all duration-150 w-full',
        selected
          ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
          : 'border-gray-200 dark:border-gray-700 hover:border-blue-300 dark:hover:border-blue-600 hover:bg-gray-50 dark:hover:bg-gray-800'
      )}
    >
      {icon && (
        <span className={cn('mb-1', selected ? 'text-blue-600 dark:text-blue-400' : 'text-gray-400')}>
          {icon}
        </span>
      )}
      <span
        className={cn(
          'text-sm font-semibold',
          selected ? 'text-blue-700 dark:text-blue-300' : 'text-gray-700 dark:text-gray-300'
        )}
      >
        {label}
      </span>
      {description && (
        <span className="text-xs text-gray-500 dark:text-gray-400 leading-tight">{description}</span>
      )}
    </button>
  );
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-2">
      {children}
    </p>
  );
}

export function PDFSettingsModal({
  isOpen,
  onClose,
  onGenerate,
  isGenerating,
  progress,
}: PDFSettingsModalProps) {
  const { pdfSettings, setPdfSettings, slides } = useSlideStore();
  const [localSettings, setLocalSettings] = useState<PDFSettings>(pdfSettings);

  const uploadedCount = slides.filter((s) => s.uploaded).length;
  const includedCount = localSettings.includeEmptyPages ? slides.length : uploadedCount;

  const update = <K extends keyof PDFSettings>(key: K, value: PDFSettings[K]) => {
    setLocalSettings((prev) => ({ ...prev, [key]: value }));
  };

  const handleGenerate = () => {
    setPdfSettings(localSettings);
    onGenerate();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="PDF Generation Settings"
      size="lg"
      className="max-h-[90vh] overflow-y-auto"
    >
      <div className="space-y-6">
        {/* Page Size */}
        <div>
          <SectionLabel>Page Size</SectionLabel>
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                { value: 'A4', label: 'A4', description: '210 × 297 mm' },
                { value: 'Letter', label: 'Letter', description: '215.9 × 279.4 mm' },
                { value: 'Custom', label: 'Custom', description: 'Set your own' },
              ] as { value: PageSize; label: string; description: string }[]
            ).map((opt) => (
              <OptionCard
                key={opt.value}
                value={opt.value}
                current={localSettings.pageSize}
                onClick={(v) => update('pageSize', v)}
                label={opt.label}
                description={opt.description}
                icon={<FileText className="h-4 w-4" />}
              />
            ))}
          </div>

          {localSettings.pageSize === 'Custom' && (
            <div className="mt-3 flex gap-3">
              <div className="flex-1">
                <label className="text-xs text-gray-500 dark:text-gray-400">Width (mm)</label>
                <input
                  type="number"
                  min={50}
                  max={1000}
                  defaultValue={210}
                  onChange={(e) => update('customWidth', Number(e.target.value))}
                  className="mt-1 w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2 text-sm text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div className="flex-1">
                <label className="text-xs text-gray-500 dark:text-gray-400">Height (mm)</label>
                <input
                  type="number"
                  min={50}
                  max={1000}
                  defaultValue={297}
                  onChange={(e) => update('customHeight', Number(e.target.value))}
                  className="mt-1 w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2 text-sm text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          )}
        </div>

        {/* Orientation */}
        <div>
          <SectionLabel>Orientation</SectionLabel>
          <div className="grid grid-cols-2 gap-2">
            {(
              [
                { value: 'portrait', label: 'Portrait', description: 'Vertical (taller)' },
                { value: 'landscape', label: 'Landscape', description: 'Horizontal (wider)' },
              ] as { value: Orientation; label: string; description: string }[]
            ).map((opt) => (
              <OptionCard
                key={opt.value}
                value={opt.value}
                current={localSettings.orientation}
                onClick={(v) => update('orientation', v)}
                label={opt.label}
                description={opt.description}
                icon={
                  opt.value === 'portrait' ? (
                    <div className="h-4 w-3 border-2 border-current rounded-sm" />
                  ) : (
                    <div className="h-3 w-4 border-2 border-current rounded-sm" />
                  )
                }
              />
            ))}
          </div>
        </div>

        {/* Image Fit */}
        <div>
          <SectionLabel>Image Fit</SectionLabel>
          <div className="grid grid-cols-3 gap-2 cursor-pointer">
            {(
              [
                { value: 'contain', label: 'Contain', description: 'Show full image with margins' },
                { value: 'cover', label: 'Cover', description: 'Fill page, may crop edges' },
                { value: 'fill', label: 'Fill', description: 'Stretch to fill page' },
              ] as { value: ImageFit; label: string; description: string }[]
            ).map((opt) => (
              <OptionCard
                key={opt.value}
                value={opt.value}
                current={localSettings.imageFit}
                onClick={(v) => update('imageFit', v)}
                label={opt.label}
                description={opt.description}
                icon={<Maximize2 className="h-4 w-4" />}
              />
            ))}
          </div>
        </div>

        {/* Quality */}
        <div>
          <SectionLabel>Output Quality</SectionLabel>
          <div className="grid grid-cols-3 gap-2 cursor-pointer">
            {(
              [
                { value: 'low', label: 'Low', description: 'Smaller file size' },
                { value: 'medium', label: 'Medium', description: 'Balanced' },
                { value: 'high', label: 'High', description: 'Best quality' },
              ] as { value: Quality; label: string; description: string }[]
            ).map((opt) => (
              <OptionCard
                key={opt.value}
                value={opt.value}
                current={localSettings.quality}
                onClick={(v) => update('quality', v)}
                label={opt.label}
                description={opt.description}
                icon={<Sparkles className="h-4 w-4 cursor-pointer" />}
              />
            ))}
          </div>
        </div>

        {/* Include Empty Pages */}
        <div>
          <SectionLabel>Empty Slides</SectionLabel>
          <div className="flex items-center justify-between rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 px-4 py-3">
            <div>
              <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Include empty pages
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                Add blank placeholder pages for slides without images
              </p>
            </div>
            <button
              onClick={() => update('includeEmptyPages', !localSettings.includeEmptyPages)}
              className={cn(
                'relative h-6 w-11 cursor-pointer rounded-full transition-colors duration-200 flex-shrink-0',
                localSettings.includeEmptyPages
                  ? 'bg-blue-600'
                  : 'bg-gray-300 dark:bg-gray-600'
              )}
              aria-label="Toggle include empty pages"
            >
              <span
                className={cn(
                  'absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-md transition-transform duration-200',
                  localSettings.includeEmptyPages ? 'translate-x-5' : 'translate-x-0.5'
                )}
              />
            </button>
          </div>
        </div>

        {/* Summary */}
        <div className="rounded-xl bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 p-4">
          <div className="flex items-center gap-2 mb-2">
            <LayoutTemplate className="h-4 w-4 text-blue-600 dark:text-blue-400" />
            <span className="text-sm font-semibold text-blue-800 dark:text-blue-300">
              PDF Summary
            </span>
          </div>
          <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs text-blue-700 dark:text-blue-400">
            <div className="flex justify-between">
              <span>Pages to generate:</span>
              <span className="font-semibold">{includedCount}</span>
            </div>
            <div className="flex justify-between">
              <span>Images uploaded:</span>
              <span className="font-semibold">{uploadedCount}</span>
            </div>
            <div className="flex justify-between">
              <span>Page size:</span>
              <span className="font-semibold">{localSettings.pageSize}</span>
            </div>
            <div className="flex justify-between">
              <span>Orientation:</span>
              <span className="font-semibold capitalize">{localSettings.orientation}</span>
            </div>
            <div className="flex justify-between">
              <span>Image fit:</span>
              <span className="font-semibold capitalize">{localSettings.imageFit}</span>
            </div>
            <div className="flex justify-between">
              <span>Quality:</span>
              <span className="font-semibold capitalize">{localSettings.quality}</span>
            </div>
          </div>
        </div>

        {/* Progress bar */}
        {isGenerating && (
          <div className="rounded-xl bg-gray-50 dark:bg-gray-800 p-4">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin text-blue-600" />
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Generating PDF...
                </span>
              </div>
              <span className="text-sm font-bold text-blue-600">{progress}%</span>
            </div>
            <div className="h-2 rounded-full bg-gray-200 dark:bg-gray-700 overflow-hidden">
              <div
                className="h-full rounded-full bg-blue-600 transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-3 pt-2">
          <Button variant="secondary" onClick={onClose} className="flex-1 cursor-pointer" disabled={isGenerating}>
            Cancel
          </Button>
          <Button
            variant="primary"
            onClick={handleGenerate}
            isLoading={isGenerating}
            disabled={isGenerating || uploadedCount === 0}
            leftIcon={!isGenerating ? <Download className="h-4 w-4" /> : undefined}
            rightIcon={!isGenerating ? <ChevronRight className="h-4 w-4" /> : undefined}
            className="flex-1 cursor-pointer"
          >
            {isGenerating ? `${progress}% Complete` : 'Generate PDF'}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
