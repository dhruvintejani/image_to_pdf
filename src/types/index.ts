export interface Slide {
  id: string;
  index: number;
  image: File | null;
  preview: string | null;
  uploaded: boolean;
  compressed?: boolean;
}

export type PageSize = 'A4' | 'Letter' | 'Custom';
export type Orientation = 'portrait' | 'landscape';
export type ImageFit = 'contain' | 'cover' | 'fill';
export type Quality = 'low' | 'medium' | 'high';

export interface PDFSettings {
  pageSize: PageSize;
  orientation: Orientation;
  imageFit: ImageFit;
  includeEmptyPages: boolean;
  quality: Quality;
  customWidth?: number;
  customHeight?: number;
}

export interface AppState {
  slides: Slide[];
  totalSlides: number;
  pdfSettings: PDFSettings;
}

export type ViewMode = 'grid' | 'list';

export interface UploadError {
  type: 'size' | 'format' | 'unknown';
  message: string;
}
