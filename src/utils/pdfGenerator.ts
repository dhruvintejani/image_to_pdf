import { jsPDF } from 'jspdf';
import { PDFSettings, Slide } from '../types';
import { fileToDataURL, getImageDimensions, compressImage } from './imageCompression';

type PageDimensions = { width: number; height: number };

function getPageDimensions(settings: PDFSettings): PageDimensions {
  const { pageSize, orientation, customWidth, customHeight } = settings;

  let width: number, height: number;

  if (pageSize === 'A4') {
    width = 210;
    height = 297;
  } else if (pageSize === 'Letter') {
    width = 215.9;
    height = 279.4;
  } else {
    width = customWidth ?? 210;
    height = customHeight ?? 297;
  }

  if (orientation === 'landscape') {
    return { width: height, height: width };
  }
  return { width, height };
}

function computeImageRect(
  imgW: number,
  imgH: number,
  pageW: number,
  pageH: number,
  fit: PDFSettings['imageFit']
): { x: number; y: number; w: number; h: number } {
  const margin = 10; // mm
  const maxW = pageW - margin * 2;
  const maxH = pageH - margin * 2;

  if (fit === 'fill') {
    return { x: margin, y: margin, w: maxW, h: maxH };
  }

  const imgAspect = imgW / imgH;
  const pageAspect = maxW / maxH;

  let w: number, h: number;

  if (fit === 'contain') {
    if (imgAspect > pageAspect) {
      w = maxW;
      h = maxW / imgAspect;
    } else {
      h = maxH;
      w = maxH * imgAspect;
    }
  } else {
    // cover
    if (imgAspect > pageAspect) {
      h = maxH;
      w = maxH * imgAspect;
    } else {
      w = maxW;
      h = maxW / imgAspect;
    }
    // clamp cover to page
    w = Math.min(w, maxW);
    h = Math.min(h, maxH);
  }

  const x = margin + (maxW - w) / 2;
  const y = margin + (maxH - h) / 2;

  return { x, y, w, h };
}

function getMimeFromFile(file: File): 'JPEG' | 'PNG' | 'WEBP' {
  if (file.type === 'image/png') return 'PNG';
  if (file.type === 'image/webp') return 'WEBP';
  return 'JPEG';
}

export async function generatePDF(
  slides: Slide[],
  settings: PDFSettings,
  onProgress?: (progress: number) => void
): Promise<void> {
  const { includeEmptyPages, quality } = settings;

  // Filter slides based on settings
  const slidesToProcess = includeEmptyPages
    ? slides
    : slides.filter((s) => s.uploaded && s.image);

  if (slidesToProcess.length === 0) {
    throw new Error('No slides to process. Please upload at least one image.');
  }

  const { width, height } = getPageDimensions(settings);

  const doc = new jsPDF({
    orientation: settings.orientation,
    unit: 'mm',
    format: settings.pageSize === 'Custom' ? [width, height] : settings.pageSize.toLowerCase() as 'a4' | 'letter',
    compress: true,
  });

  const _qualityMap: Record<PDFSettings['quality'], number> = {
    low: 0.5,
    medium: 0.75,
    high: 0.95,
  };
  void _qualityMap;

  let pageIndex = 0;

  for (let i = 0; i < slidesToProcess.length; i++) {
    const slide = slidesToProcess[i];

    if (pageIndex > 0) {
      doc.addPage(
        settings.pageSize === 'Custom' ? [width, height] : settings.pageSize.toLowerCase() as 'a4' | 'letter',
        settings.orientation
      );
    }
    pageIndex++;

    const pageW = doc.internal.pageSize.getWidth();
    const pageH = doc.internal.pageSize.getHeight();

    if (!slide.uploaded || !slide.image) {
      // Empty page
      doc.setFillColor(248, 249, 250);
      doc.rect(0, 0, pageW, pageH, 'F');

      doc.setDrawColor(200, 200, 200);
      doc.setLineWidth(0.5);
      const boxX = pageW * 0.2;
      const boxY = pageH * 0.35;
      const boxW = pageW * 0.6;
      const boxH = pageH * 0.3;
      doc.roundedRect(boxX, boxY, boxW, boxH, 4, 4, 'D');

      doc.setTextColor(150, 150, 150);
      doc.setFontSize(14);
      doc.text('No Image', pageW / 2, pageH / 2 - 5, { align: 'center' });

      doc.setFontSize(10);
      doc.text(`Slide ${slide.index}`, pageW / 2, pageH / 2 + 8, { align: 'center' });

      doc.setTextColor(200, 200, 200);
      doc.setFontSize(8);
      doc.text(`Page ${pageIndex}`, pageW / 2, pageH - 8, { align: 'center' });
    } else {
      try {
        // Compress image for PDF
        const compressed = await compressImage(slide.image, quality);
        const dataUrl = await fileToDataURL(compressed);
        const dims = await getImageDimensions(dataUrl);

        const rect = computeImageRect(dims.width, dims.height, pageW, pageH, settings.imageFit);
        const mime = getMimeFromFile(slide.image);

        // White background
        doc.setFillColor(255, 255, 255);
        doc.rect(0, 0, pageW, pageH, 'F');

        doc.addImage(
          dataUrl,
          mime,
          rect.x,
          rect.y,
          rect.w,
          rect.h,
          undefined,
          'FAST',
          0
        );

        // Subtle page number
        doc.setTextColor(180, 180, 180);
        doc.setFontSize(7);
        doc.text(`${slide.index}`, pageW - 8, pageH - 4, { align: 'center' });
      } catch (err) {
        console.error(`Failed to process slide ${slide.index}:`, err);
        // Add error page
        doc.setFillColor(255, 245, 245);
        doc.rect(0, 0, pageW, pageH, 'F');
        doc.setTextColor(200, 50, 50);
        doc.setFontSize(12);
        doc.text(`Error loading slide ${slide.index}`, pageW / 2, pageH / 2, { align: 'center' });
      }
    }

    if (onProgress) {
      onProgress(Math.round(((i + 1) / slidesToProcess.length) * 100));
    }
  }

  const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  const filename = `images-to-pdf-${timestamp}.pdf`;
  doc.save(filename);
}
