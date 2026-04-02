'use client';

export default function GlobalError({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-xl rounded-xl border border-red-700 bg-black/80 p-6 text-center">
        <p className="text-sm font-black uppercase tracking-[0.2em] text-red-300">System Fault</p>
        <h2 className="mt-2 text-2xl font-black uppercase tracking-[0.16em] text-red-200">Broadcast Panel Recovered</h2>
        <p className="mt-3 text-sm text-zinc-300">A rendering error occurred. Restart this view without taking the stream offline.</p>
        <button
          type="button"
          onClick={reset}
          className="mt-5 rounded-lg bg-red-600 px-5 py-2 text-sm font-black uppercase tracking-[0.16em] text-black"
        >
          Retry Render
        </button>
      </div>
    </main>
  );
}
