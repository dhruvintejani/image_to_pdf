import { useCallback } from 'react';
import { toast } from 'sonner';
import { generatePDF } from '../utils/pdfGenerator';
import { useSlideStore } from '../store/slideStore';

interface UsePDFGeneratorReturn {
  generatePdf: () => Promise<void>;
  isGenerating: boolean;
  progress: number;
}

export function usePDFGenerator(): UsePDFGeneratorReturn {
  const { slides, pdfSettings, isGeneratingPDF, pdfProgress, setIsGeneratingPDF, setPdfProgress } =
    useSlideStore();

  const generatePdf = useCallback(async () => {
    const uploadedCount = slides.filter((s) => s.uploaded).length;
    if (uploadedCount === 0) {
      toast.error('Please upload at least one image before generating a PDF.');
      return;
    }

    setIsGeneratingPDF(true);
    setPdfProgress(0);

    const toastId = toast.loading('Preparing PDF generation...');

    try {
      await generatePDF(slides, pdfSettings, (progress) => {
        setPdfProgress(progress);
        toast.loading(`Generating PDF... ${progress}%`, { id: toastId });
      });

      toast.success('PDF generated and downloaded successfully!', { id: toastId });
    } catch (error) {
      console.error('PDF generation failed:', error);
      const message = error instanceof Error ? error.message : 'PDF generation failed. Please try again.';
      toast.error(message, { id: toastId });
    } finally {
      setIsGeneratingPDF(false);
      setPdfProgress(0);
    }
  }, [slides, pdfSettings, setIsGeneratingPDF, setPdfProgress]);

  return {
    generatePdf,
    isGenerating: isGeneratingPDF,
    progress: pdfProgress,
  };
}
