'use client';

import { useState } from 'react';
import { AddResultInput } from '@/types';
import { Activity, Swords } from 'lucide-react';

interface ResultFormProps {
  onSubmit: (result: AddResultInput) => void;
}

export default function ResultForm({ onSubmit }: ResultFormProps) {
  const [teamName, setTeamName] = useState<string>('');
  const [kills, setKills] = useState<string>('');
  const [error, setError] = useState<string>('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!teamName.trim()) {
      setError('Team name is required');
      return;
    }

    const killsNum = parseInt(kills, 10);

    if (Number.isNaN(killsNum) || killsNum < 0) {
      setError('Kills must be 0 or greater');
      return;
    }

    onSubmit({ teamName: teamName.trim(), kills: killsNum });

    setTeamName('');
    setKills('');
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-5 rounded-xl border border-red-700/60 bg-black/60 p-6 backdrop-blur-sm"
    >
      <h2 className="flex items-center gap-2 text-xl font-black uppercase tracking-widest text-red-500">
        <Swords className="h-5 w-5" />
        Add Result
      </h2>

      <div>
        <label className="mb-2 block text-xs font-bold uppercase tracking-[0.25em] text-red-300">
          Team Name
        </label>
        <input
          type="text"
          value={teamName}
          onChange={(e) => setTeamName(e.target.value)}
          placeholder="ENTER TEAM"
          className="w-full rounded-lg border border-red-900 bg-black px-4 py-3 font-semibold uppercase tracking-wide text-red-100 placeholder:text-red-900 focus:border-red-500 focus:outline-none"
        />
      </div>

      <div>
        <label className="mb-2 block text-xs font-bold uppercase tracking-[0.25em] text-red-300">
          Kills
        </label>
        <input
          type="number"
          value={kills}
          onChange={(e) => setKills(e.target.value)}
          placeholder="0"
          min="0"
          className="w-full rounded-lg border border-red-900 bg-black px-4 py-3 font-mono font-bold text-red-100 placeholder:text-red-900 focus:border-red-500 focus:outline-none"
        />
      </div>

      {error && (
        <div className="rounded-lg border border-red-700/70 bg-red-950/40 p-3 text-sm font-semibold text-red-300">
          {error}
        </div>
      )}

      <button
        type="submit"
        className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-3 text-sm font-black uppercase tracking-[0.18em] text-black transition hover:bg-red-500"
      >
        <Activity className="h-4 w-4" />
        Add Result
      </button>
    </form>
  );
}
