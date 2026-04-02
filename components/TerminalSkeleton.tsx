'use client';

interface TerminalSkeletonProps {
  rows?: number;
}

export default function TerminalSkeleton({ rows = 10 }: TerminalSkeletonProps) {
  return (
    <div className="terminal-skeleton mt-6 rounded-2xl border border-red-600/60 bg-black/85 p-4 shadow-[0_0_40px_rgba(255,0,0,0.12)]">
      <div className="mb-3 h-4 w-52 rounded bg-red-500/40" />
      <div className="space-y-2">
        {Array.from({ length: rows }).map((_, index) => (
          <div key={index} className="h-6 rounded bg-red-950/45" />
        ))}
      </div>
    </div>
  );
}
