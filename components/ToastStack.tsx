'use client';

import { CheckCircle2, Image as ImageIcon, Trash2, XCircle } from 'lucide-react';

export interface ToastItem {
  id: string;
  kind: 'success' | 'delete' | 'export' | 'error';
  message: string;
}

interface ToastStackProps {
  toasts: ToastItem[];
}

function getToastIcon(kind: ToastItem['kind']) {
  if (kind === 'delete') {
    return <Trash2 className="h-4 w-4 text-red-300" />;
  }

  if (kind === 'export') {
    return <ImageIcon className="h-4 w-4 text-red-300" />;
  }

  if (kind === 'error') {
    return <XCircle className="h-4 w-4 text-amber-300" />;
  }

  return <CheckCircle2 className="h-4 w-4 text-emerald-300" />;
}

export default function ToastStack({ toasts }: ToastStackProps) {
  return (
    <div className="pointer-events-none fixed right-3 top-3 z-50 flex w-[min(92vw,360px)] flex-col gap-2">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="flex items-center gap-2 rounded-lg border border-red-800/70 bg-black/90 px-3 py-2 text-xs font-bold uppercase tracking-wider text-red-100 shadow-[0_0_18px_rgba(255,0,0,0.2)]"
        >
          {getToastIcon(toast.kind)}
          <span>{toast.message}</span>
        </div>
      ))}
    </div>
  );
}
