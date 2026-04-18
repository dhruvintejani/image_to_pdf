import { create } from 'zustand';
import { Slide, PDFSettings, ViewMode } from '../types';

function createEmptySlide(index: number): Slide {
  return {
    id: `slide-${index}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    index,
    image: null,
    preview: null,
    uploaded: false,
  };
}

function createSlides(count: number): Slide[] {
  return Array.from({ length: count }, (_, i) => createEmptySlide(i + 1));
}

interface SlideStore {
  slides: Slide[];
  totalSlides: number;
  viewMode: ViewMode;
  pdfSettings: PDFSettings;
  isGeneratingPDF: boolean;
  pdfProgress: number;
  isDarkMode: boolean;

  // Actions
  setTotalSlides: (count: number) => void;
  updateSlide: (id: string, data: Partial<Slide>) => void;
  clearSlide: (id: string) => void;
  clearAllSlides: () => void;
  reorderSlides: (fromIndex: number, toIndex: number) => void;
  setViewMode: (mode: ViewMode) => void;
  setPdfSettings: (settings: Partial<PDFSettings>) => void;
  setIsGeneratingPDF: (val: boolean) => void;
  setPdfProgress: (val: number) => void;
  toggleDarkMode: () => void;
  getUploadedCount: () => number;
}

const DEFAULT_PDF_SETTINGS: PDFSettings = {
  pageSize: 'A4',
  orientation: 'portrait',
  imageFit: 'contain',
  includeEmptyPages: false,
  quality: 'high',
};

export const useSlideStore = create<SlideStore>((set, get) => ({
  slides: createSlides(6),
  totalSlides: 6,
  viewMode: 'grid',
  pdfSettings: DEFAULT_PDF_SETTINGS,
  isGeneratingPDF: false,
  pdfProgress: 0,
  isDarkMode: false,

  setTotalSlides: (count: number) => {
    const clamped = Math.max(1, Math.min(100, count));
    const current = get().slides;

    let newSlides: Slide[];
    if (clamped > current.length) {
      const extra = Array.from({ length: clamped - current.length }, (_, i) =>
        createEmptySlide(current.length + i + 1)
      );
      newSlides = [...current, ...extra];
    } else {
      newSlides = current.slice(0, clamped);
    }

    // Reassign indices to match positions
    newSlides = newSlides.map((s, i) => ({ ...s, index: i + 1 }));

    set({ slides: newSlides, totalSlides: clamped });
  },

  updateSlide: (id: string, data: Partial<Slide>) => {
    set((state) => ({
      slides: state.slides.map((s) => (s.id === id ? { ...s, ...data } : s)),
    }));
  },

  clearSlide: (id: string) => {
    set((state) => ({
      slides: state.slides.map((s) =>
        s.id === id
          ? { ...s, image: null, preview: null, uploaded: false, compressed: false }
          : s
      ),
    }));
  },

  clearAllSlides: () => {
    set((state) => ({
      slides: state.slides.map((s) => ({
        ...s,
        image: null,
        preview: null,
        uploaded: false,
        compressed: false,
      })),
    }));
  },

  reorderSlides: (fromIndex: number, toIndex: number) => {
    set((state) => {
      const slides = [...state.slides];
      const [removed] = slides.splice(fromIndex, 1);
      slides.splice(toIndex, 0, removed);
      // Reassign indices
      return { slides: slides.map((s, i) => ({ ...s, index: i + 1 })) };
    });
  },

  setViewMode: (mode: ViewMode) => set({ viewMode: mode }),

  setPdfSettings: (settings: Partial<PDFSettings>) => {
    set((state) => ({ pdfSettings: { ...state.pdfSettings, ...settings } }));
  },

  setIsGeneratingPDF: (val: boolean) => set({ isGeneratingPDF: val }),
  setPdfProgress: (val: number) => set({ pdfProgress: val }),

  toggleDarkMode: () => set((state) => ({ isDarkMode: !state.isDarkMode })),

  getUploadedCount: () => get().slides.filter((s) => s.uploaded).length,
}));
