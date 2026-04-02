'use client';

import { Building2 } from 'lucide-react';

export default function SponsorSection() {
  return (
    <section className="mt-10 border-t border-zinc-800/80 pt-8">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-2 rounded-xl border border-zinc-800 bg-[#0a0a0a] px-6 py-8 text-center">
        <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-zinc-500">
          Main Sponsor
        </p>
        <div className="inline-flex items-center gap-3">
          <Building2 className="h-5 w-5 text-zinc-500" />
          <h2 className="sponsor-glow text-3xl font-black uppercase tracking-[0.32em] text-zinc-200 sm:text-4xl">
            ODDSOCEAN
          </h2>
        </div>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-zinc-500">
          Esports Management & Talent Partner
        </p>
      </div>
      <style>{`
        @keyframes sponsorPulse {
          0%, 84%, 100% {
            text-shadow: none;
            color: #d4d4d8;
          }
          88%, 92% {
            text-shadow: 0 0 10px rgba(188, 0, 0, 0.45), 0 0 20px rgba(188, 0, 0, 0.2);
            color: #f4f4f5;
          }
        }

        .sponsor-glow {
          animation: sponsorPulse 5s ease-in-out infinite;
        }
      `}</style>
    </section>
  );
}
