import { useState, useEffect, useCallback } from 'react';
import { Toaster } from 'sonner';
import {
  FileDown,
  Moon,
  Sun,
  ImageIcon,
  Keyboard,
  Zap,
  Upload,
  Settings,
  Info,
} from 'lucide-react';
import { SlideConfigurator } from './components/SlideConfigurator';
import { SlideGrid } from './components/SlideGrid';
import { PDFSettingsModal } from './components/PDFSettingsModal';
import { PreviewModal } from './components/PreviewModal';
import { ImageUploader } from './components/ImageUploader';
import { Button } from './components/ui/Button';
import { useSlideStore } from './store/slideStore';
import { usePDFGenerator } from './hooks/usePDFGenerator';
import { Slide } from './types';
import { cn } from './utils/cn';

export default function App() {
  const {
    slides,
    isDarkMode,
    toggleDarkMode,
    getUploadedCount,
    totalSlides,
    updateSlide,
  } = useSlideStore();

  const { generatePdf, isGenerating, progress } = usePDFGenerator();

  const [showPDFModal, setShowPDFModal] = useState(false);
  const [previewSlide, setPreviewSlide] = useState<Slide | null>(null);
  const [showShortcuts, setShowShortcuts] = useState(false);
  const [showBulkUpload, setShowBulkUpload] = useState(false);

  const uploadedCount = getUploadedCount();

  // Dark mode effect
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyboard = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey) {
        if (e.key === 'g' || e.key === 'G') {
          e.preventDefault();
          if (uploadedCount > 0 && !isGenerating) setShowPDFModal(true);
        }
        if (e.key === 'z' || e.key === 'Z') {
          if (!e.shiftKey) return; // Only Ctrl+Shift+Z or just check for Ctrl+Z
          e.preventDefault();
        }
      }
    };
    document.addEventListener('keydown', handleKeyboard);
    return () => document.removeEventListener('keydown', handleKeyboard);
  }, [uploadedCount, isGenerating]);

  const handlePreview = useCallback((slide: Slide) => {
    setPreviewSlide(slide);
  }, []);

  const handleGenerate = useCallback(async () => {
    await generatePdf();
    setShowPDFModal(false);
  }, [generatePdf]);

  const handleBulkUpload = useCallback(
    async (file: File) => {
      // Find first empty slide
      const emptySlide = slides.find((s) => !s.uploaded);
      if (!emptySlide) {
        const { toast } = await import('sonner');
        toast.error('All slides are already filled! Increase slide count to add more.');
        return;
      }
      // Handle via store directly
      const { compressImage, fileToDataURL } = await import('./utils/imageCompression');
      const { validateFile } = await import('./utils/validators');
      const { toast } = await import('sonner');

      const error = validateFile(file);
      if (error) {
        toast.error(error.message);
        return;
      }

      const compressed = await compressImage(file, 'high');
      const preview = await fileToDataURL(compressed);
      updateSlide(emptySlide.id, { image: compressed, preview, uploaded: true });
      toast.success(`Image added to Slide ${emptySlide.index}`);
    },
    [slides, updateSlide]
  );

  return (
    <div className={cn('min-h-screen transition-colors duration-200', isDarkMode ? 'dark' : '')}>
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950 text-gray-900 dark:text-gray-100">
        {/* Toast notifications */}
        <Toaster
          position="top-right"
          richColors
          expand={false}
          toastOptions={{
            className: 'rounded-xl shadow-lg',
            duration: 3000,
          }}
        />

        {/* Header */}
        <header className="sticky top-0 z-40 border-b border-gray-200 dark:border-gray-800 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md">
          <div className="mx-auto max-w-screen-2xl px-4 sm:px-6 lg:px-8">
            <div className="flex h-16 items-center justify-between gap-4">
              {/* Logo */}
              <div className="flex items-center gap-3 flex-shrink-0">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-blue-700 shadow-sm shadow-blue-300 dark:shadow-blue-900">
                  <FileDown className="h-5 w-5 text-white" />
                </div>
                <div className="hidden sm:block">
                  <h1 className="text-base font-bold text-gray-900 dark:text-white leading-tight">
                    Image to PDF
                  </h1>
                  <p className="text-[10px] text-gray-500 dark:text-gray-400 leading-tight -mt-0.5">
                    Professional Converter
                  </p>
                </div>
              </div>

              {/* Center stats */}
              <div className="hidden md:flex items-center gap-6">
                <div className="flex items-center gap-2 text-sm">
                  <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
                  <span className="text-gray-500 dark:text-gray-400">
                    <span className="font-semibold text-gray-900 dark:text-white">{uploadedCount}</span>
                    {' '}of{' '}
                    <span className="font-semibold text-gray-900 dark:text-white">{totalSlides}</span>
                    {' '}slides uploaded
                  </span>
                </div>

                {uploadedCount > 0 && (
                  <div className="h-1.5 w-24 rounded-full bg-gray-200 dark:bg-gray-700 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-blue-500 transition-all duration-500"
                      style={{ width: `${(uploadedCount / totalSlides) * 100}%` }}
                    />
                  </div>
                )}
              </div>

              {/* Right actions */}
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setShowShortcuts(!showShortcuts)}
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                  aria-label="Keyboard shortcuts"
                >
                  <Keyboard className="h-4 w-4" />
                </button>

                <button
                  onClick={toggleDarkMode}
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                  aria-label="Toggle dark mode"
                >
                  {isDarkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                </button>

                <Button
                  variant="primary"
                  size="sm"
                  leftIcon={<FileDown className="h-4 w-4" />}
                  onClick={() => setShowPDFModal(true)}
                  disabled={uploadedCount === 0 || isGenerating}
                  isLoading={isGenerating}
                  className="hidden sm:inline-flex cursor-pointer"
                >
                  {isGenerating ? `${progress}%` : 'Generate PDF'}
                </Button>
              </div>
            </div>
          </div>
        </header>

        {/* Keyboard shortcuts panel */}
        {showShortcuts && (
          <div className="border-b border-gray-200 dark:border-gray-800 bg-blue-50 dark:bg-blue-950/30 px-4 py-3">
            <div className="mx-auto max-w-screen-2xl">
              <div className="flex items-center gap-6 flex-wrap text-xs text-gray-600 dark:text-gray-400">
                <span className="font-medium text-blue-700 dark:text-blue-400 flex items-center gap-1">
                  <Keyboard className="h-3 w-3 cursor-pointer" /> Shortcuts:
                </span>
                <kbd className="flex items-center gap-1">
                  <span className="rounded bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 px-1.5 py-0.5 font-mono text-[10px]">Ctrl</span>
                  <span>+</span>
                  <span className="rounded bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 px-1.5 py-0.5 font-mono text-[10px]">G</span>
                  <span className="ml-1">Generate PDF</span>
                </kbd>
                <kbd className="flex items-center gap-1">
                  <span className="rounded bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 px-1.5 py-0.5 font-mono text-[10px]">Esc</span>
                  <span className="ml-1">Close modal</span>
                </kbd>
                <kbd className="flex items-center gap-1">
                  <span className="rounded bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 px-1.5 py-0.5 font-mono text-[10px]">← →</span>
                  <span className="ml-1">Navigate preview</span>
                </kbd>
              </div>
            </div>
          </div>
        )}

        {/* Main content */}
        <main className="mx-auto max-w-screen-2xl px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col lg:flex-row gap-6">
            {/* Sidebar */}
            <aside className="lg:w-72 xl:w-80 flex-shrink-0 space-y-4">
              {/* Slide configurator */}
              <SlideConfigurator />

              {/* Bulk upload */}
              <div className="rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 p-5 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-purple-100 dark:bg-purple-900/40">
                      <Upload className="h-4 w-4 text-purple-600 dark:text-purple-400" />
                    </div>
                    <h2 className="font-semibold text-gray-900 dark:text-white text-sm">
                      Quick Upload
                    </h2>
                  </div>
                  <button
                    onClick={() => setShowBulkUpload(!showBulkUpload)}
                    className="text-xs text-blue-500 hover:text-blue-600 cursor-pointer font-medium"
                  >
                    {showBulkUpload ? 'Hide' : 'Show'}
                  </button>
                </div>
                {showBulkUpload && (
                  <ImageUploader
                    onFileAccepted={handleBulkUpload}
                    className="min-h-[120px]"
                  />
                )}
                {!showBulkUpload && (
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Upload an image to the next available empty slide automatically.
                  </p>
                )}
              </div>

              {/* PDF Actions */}
              <div className="rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 p-5 shadow-sm space-y-3">
                <div className="flex items-center gap-2 mb-4">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-green-100 dark:bg-green-900/40">
                    <Settings className="h-4 w-4 text-green-600 dark:text-green-400" />
                  </div>
                  <h2 className="font-semibold text-gray-900 dark:text-white text-sm">
                    PDF Export
                  </h2>
                </div>

                {uploadedCount === 0 ? (
                  <div className="rounded-xl bg-gray-50 dark:bg-gray-800 p-4 text-center">
                    <ImageIcon className="h-8 w-8 text-gray-300 dark:text-gray-600 mx-auto mb-2" />
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Upload at least one image to generate a PDF
                    </p>
                  </div>
                ) : (
                  <>
                    <div className="rounded-xl bg-green-50 dark:bg-green-900/20 p-3">
                      <div className="flex items-center gap-2">
                        <Zap className="h-4 w-4 text-green-600 dark:text-green-400" />
                        <p className="text-xs font-medium text-green-700 dark:text-green-400">
                          Ready to generate!
                        </p>
                      </div>
                      <p className="text-xs text-green-600 dark:text-green-500 mt-1">
                        {uploadedCount} image{uploadedCount !== 1 ? 's' : ''} ready for PDF
                      </p>
                    </div>

                    {isGenerating && (
                      <div className="space-y-2">
                        <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400">
                          <span>Generating...</span>
                          <span>{progress}%</span>
                        </div>
                        <div className="h-2 rounded-full bg-gray-200 dark:bg-gray-700 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-blue-600 transition-all duration-300"
                            style={{ width: `${progress}%` }}
                          />
                        </div>
                      </div>
                    )}
                  </>
                )}

                <Button
                  variant="primary"
                  size="md"
                  leftIcon={<FileDown className="h-4 w-4" />}
                  onClick={() => setShowPDFModal(true)}
                  disabled={uploadedCount === 0 || isGenerating}
                  isLoading={isGenerating}
                  className="w-full cursor-pointer"
                >
                  {isGenerating ? `Generating... ${progress}%` : 'Generate PDF'}
                </Button>
              </div>

              {/* Info */}
              <div className="rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 p-5 shadow-sm">
                <div className="flex items-center gap-2 mb-3">
                  <Info className="h-4 w-4 text-gray-400" />
                  <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    How to use
                  </h3>
                </div>
                <ol className="space-y-2 text-xs text-gray-500 dark:text-gray-400">
                  <li className="flex gap-2">
                    <span className="flex-shrink-0 font-bold text-blue-500">1.</span>
                    Set the number of slides (1–100)
                  </li>
                  <li className="flex gap-2">
                    <span className="flex-shrink-0 font-bold text-blue-500">2.</span>
                    Click any slide card to upload an image
                  </li>
                  <li className="flex gap-2">
                    <span className="flex-shrink-0 font-bold text-blue-500">3.</span>
                    Drag slides to reorder them
                  </li>
                  <li className="flex gap-2">
                    <span className="flex-shrink-0 font-bold text-blue-500">4.</span>
                    Click "Generate PDF" to download
                  </li>
                </ol>
              </div>
            </aside>

            {/* Main slide area */}
            <div className="flex-1 min-w-0">
              {/* Section header */}
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                    Slide Manager
                  </h2>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
                    Click any slide to upload · Drag to reorder · Hover for actions
                  </p>
                </div>
              </div>

              {/* Slides */}
              <div className="rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 p-5 shadow-sm">
                <SlideGrid onPreview={handlePreview} />
              </div>
            </div>
          </div>
        </main>

        {/* Mobile Generate Button (sticky) */}
        <div className="sm:hidden sticky bottom-0 z-30 border-t border-gray-200 dark:border-gray-800 bg-white/90 dark:bg-gray-900/90 backdrop-blur-md px-4 py-3">
          <Button
            variant="primary"
            size="lg"
            leftIcon={<FileDown className="h-5 w-5" />}
            onClick={() => setShowPDFModal(true)}
            disabled={uploadedCount === 0 || isGenerating}
            isLoading={isGenerating}
            className="w-full"
          >
            {isGenerating ? `Generating... ${progress}%` : `Generate PDF (${uploadedCount} images)`}
          </Button>
        </div>

        {/* Footer */}
        <footer className="border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 py-6 mt-8">
          <div className="mx-auto max-w-screen-2xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-sm text-gray-400 dark:text-gray-500">
              <div className="flex items-center gap-2">
                <FileDown className="h-4 w-4 text-blue-500" />
                <span className="font-medium text-gray-600 dark:text-gray-400">
                  Image to PDF Converter
                </span>
                {/* <span>· All processing done locally in your browser</span> */}
              </div>
              <div className="flex items-center gap-4">
                <span className="text-xs">Supports JPG, PNG, WEBP, GIF · Max 10MB</span>
                <span className="text-xs bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 px-2 py-0.5 rounded-full font-medium">
                  100% Browser-based
                </span>
              </div>
            </div>
          </div>
        </footer>

        {/* PDF Settings Modal */}
        <PDFSettingsModal
          isOpen={showPDFModal}
          onClose={() => setShowPDFModal(false)}
          onGenerate={handleGenerate}
          isGenerating={isGenerating}
          progress={progress}
        />

        {/* Preview Modal */}
        <PreviewModal
          slide={previewSlide}
          slides={slides}
          onClose={() => setPreviewSlide(null)}
          onNavigate={setPreviewSlide}
        />
      </div>
    </div>
  );
}
