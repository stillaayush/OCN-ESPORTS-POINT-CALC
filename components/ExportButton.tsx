'use client';

import { toPng } from 'html-to-image';
import { Image as ImageIcon } from 'lucide-react';

interface ExportButtonProps {
  targetId: string;
  fileName: string;
  onSuccess: () => void;
  onError: () => void;
}

export default function ExportButton({ targetId, fileName, onSuccess, onError }: ExportButtonProps) {
  const handleDownload = async () => {
    const node = document.getElementById(targetId);

    if (!node) {
      onError();
      return;
    }

    try {
      const dataUrl = await toPng(node, {
        cacheBust: true,
        pixelRatio: 2,
        backgroundColor: '#020202',
      });

      const link = document.createElement('a');
      link.download = `${fileName}.png`;
      link.href = dataUrl;
      link.click();
      onSuccess();
    } catch {
      onError();
    }
  };

  return (
    <button
      type="button"
      onClick={handleDownload}
      className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-red-500/70 bg-transparent px-4 py-3 text-sm font-black uppercase tracking-[0.22em] text-white transition duration-300 hover:bg-red-500 hover:text-black"
      style={{ boxShadow: '0 0 20px rgba(255, 0, 0, 0.3)' }}
    >
      <ImageIcon className="h-4 w-4" />
      Download PNG
    </button>
  );
}
