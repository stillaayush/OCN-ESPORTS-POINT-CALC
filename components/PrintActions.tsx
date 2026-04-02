'use client';

import { useState } from 'react';
import { toPng } from 'html-to-image';
import { jsPDF } from 'jspdf';
import { FileText, Printer, Share2 } from 'lucide-react';

interface PrintActionsProps {
  targetId: string;
  fileName: string;
  isPrintPreview: boolean;
  onTogglePrintPreview: () => void;
  onPrintSuccess: () => void;
  onPrintError: () => void;
  onPdfSuccess: () => void;
  onPdfError: () => void;
  onShareSuccess: () => void;
  onShareError: () => void;
}

function wait(ms: number) {
  return new Promise<void>((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

async function getCapturePng(targetId: string): Promise<string> {
  const node = document.getElementById(targetId);

  if (!node) {
    throw new Error('Capture target not found');
  }

  return toPng(node, {
    cacheBust: true,
    pixelRatio: 2,
    backgroundColor: '#050505',
  });
}

async function buildPdfBlob(targetId: string): Promise<Blob> {
  const imageUrl = await getCapturePng(targetId);
  const image = await new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Unable to render image for PDF export'));
    img.src = imageUrl;
  });

  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 10;
  const maxWidth = pageWidth - margin * 2;
  const maxHeight = pageHeight - margin * 2;

  const widthRatio = maxWidth / image.width;
  const heightRatio = maxHeight / image.height;
  const scale = Math.min(widthRatio, heightRatio);

  const drawWidth = image.width * scale;
  const drawHeight = image.height * scale;
  const x = (pageWidth - drawWidth) / 2;
  const y = margin;

  doc.addImage(imageUrl, 'PNG', x, y, drawWidth, drawHeight, undefined, 'FAST');
  return doc.output('blob');
}

export default function PrintActions({
  targetId,
  fileName,
  isPrintPreview,
  onTogglePrintPreview,
  onPrintSuccess,
  onPrintError,
  onPdfSuccess,
  onPdfError,
  onShareSuccess,
  onShareError,
}: PrintActionsProps) {
  const [isPrinting, setIsPrinting] = useState(false);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);

  const handlePrint = async () => {
    try {
      setIsPrinting(true);

      if (!isPrintPreview) {
        onTogglePrintPreview();
        await wait(140);
      }

      window.print();
      onPrintSuccess();
    } catch {
      onPrintError();
    } finally {
      setIsPrinting(false);
    }
  };

  const handleSavePdf = async () => {
    try {
      setIsGeneratingPdf(true);
      const pdfBlob = await buildPdfBlob(targetId);
      const downloadUrl = URL.createObjectURL(pdfBlob);
      const link = document.createElement('a');
      link.download = `${fileName}.pdf`;
      link.href = downloadUrl;
      link.click();
      URL.revokeObjectURL(downloadUrl);
      onPdfSuccess();
    } catch {
      onPdfError();
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  const handleSharePdf = async () => {
    try {
      setIsGeneratingPdf(true);
      const pdfBlob = await buildPdfBlob(targetId);
      const file = new File([pdfBlob], `${fileName}.pdf`, { type: 'application/pdf' });

      const shareSupported = typeof navigator !== 'undefined' && typeof navigator.share === 'function';
      const canShareFile =
        shareSupported &&
        typeof navigator.canShare === 'function' &&
        navigator.canShare({ files: [file] });

      if (!shareSupported || !canShareFile) {
        throw new Error('Web Share is not supported for PDF files on this device');
      }

      await navigator.share({
        title: 'OCN ESP CALC Standings',
        text: 'Official standings exported by OCN ESP CALC',
        files: [file],
      });

      onShareSuccess();
    } catch {
      onShareError();
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  return (
    <div className="space-y-2 print-hidden">
      <button
        type="button"
        onClick={onTogglePrintPreview}
        className={`inline-flex w-full items-center justify-center gap-2 rounded-lg border px-4 py-3 text-xs font-black uppercase tracking-[0.18em] transition ${
          isPrintPreview
            ? 'border-amber-500 bg-amber-600/80 text-black hover:bg-amber-500'
            : 'border-red-700 bg-black text-red-300 hover:border-red-500 hover:text-red-100'
        }`}
      >
        <Printer className="h-4 w-4" />
        {isPrintPreview ? 'Exit Print Preview' : 'Enable Print Preview'}
      </button>

      <button
        type="button"
        onClick={handlePrint}
        disabled={isPrinting}
        className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-red-400 bg-red-600/90 px-4 py-3 text-sm font-black uppercase tracking-[0.18em] text-black transition enabled:hover:bg-red-500 disabled:cursor-not-allowed disabled:opacity-60"
      >
        <Printer className="h-4 w-4" />
        {isPrinting ? 'Opening Print...' : 'Print Standings'}
      </button>

      <button
        type="button"
        onClick={handleSavePdf}
        disabled={isGeneratingPdf}
        className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-red-800 bg-black px-4 py-3 text-xs font-black uppercase tracking-[0.18em] text-red-300 transition enabled:hover:border-red-500 enabled:hover:text-red-100 disabled:cursor-not-allowed disabled:opacity-60"
      >
        <FileText className="h-4 w-4" />
        {isGeneratingPdf ? 'Building PDF...' : 'Save as PDF'}
      </button>

      <button
        type="button"
        onClick={handleSharePdf}
        disabled={isGeneratingPdf}
        className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-red-800 bg-black px-4 py-3 text-xs font-black uppercase tracking-[0.18em] text-red-300 transition enabled:hover:border-red-500 enabled:hover:text-red-100 disabled:cursor-not-allowed disabled:opacity-60"
      >
        <Share2 className="h-4 w-4" />
        Share PDF
      </button>
    </div>
  );
}
