'use client';

import { useState } from 'react';
import { AddResultInput } from '@/types';
import { Activity, Check, FileSpreadsheet, Swords } from 'lucide-react';

interface ResultFormProps {
  onSubmit: (result: AddResultInput) => void;
  onBulkSubmit: (results: AddResultInput[]) => void;
}

export default function ResultForm({ onSubmit, onBulkSubmit }: ResultFormProps) {
  const [teamName, setTeamName] = useState<string>('');
  const [kills, setKills] = useState<string>('');
  const [placement, setPlacement] = useState<string>('');
  const [killMultiplier, setKillMultiplier] = useState<string>('1');
  const [logoUrl, setLogoUrl] = useState<string>('');
  const [abbreviation, setAbbreviation] = useState<string>('');
  const [playerRows, setPlayerRows] = useState<string>('');
  const [bulkRows, setBulkRows] = useState<string>('');
  const [error, setError] = useState<string>('');
  const [bulkError, setBulkError] = useState<string>('');

  const parsePlayerRows = (): AddResultInput['players'] | null => {
    const lines = playerRows
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);

    if (lines.length === 0) {
      return undefined;
    }

    const parsed = [] as NonNullable<AddResultInput['players']>;

    for (let i = 0; i < lines.length; i += 1) {
      const cols = lines[i].split(',').map((value) => value.trim());

      if (cols.length < 2) {
        setError(`Player row ${i + 1} must be: Name, Kills[, OpponentA|OpponentB]`);
        return null;
      }

      const playerName = cols[0];
      const playerKills = parseInt(cols[1], 10);

      if (!playerName || Number.isNaN(playerKills) || playerKills < 0) {
        setError(`Player row ${i + 1} has invalid name or kills`);
        return null;
      }

      const deathLog = cols[2]
        ? cols[2]
            .split('|')
            .map((entry) => entry.trim())
            .filter(Boolean)
        : [];

      parsed.push({
        name: playerName,
        kills: playerKills,
        deathLog,
      });
    }

    return parsed;
  };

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

    const placementNum = parseInt(placement, 10);

    if (Number.isNaN(placementNum) || placementNum <= 0) {
      setError('Placement must be 1 or greater');
      return;
    }

    const killMultiplierNum = parseFloat(killMultiplier);

    if (Number.isNaN(killMultiplierNum) || killMultiplierNum < 1) {
      setError('Kill multiplier must be 1 or greater');
      return;
    }

    const players = parsePlayerRows();

    if (players === null) {
      return;
    }

    onSubmit({
      teamName: teamName.trim(),
      kills: killsNum,
      players,
      placement: placementNum,
      killMultiplier: killMultiplierNum,
      logoUrl: logoUrl.trim() || undefined,
      abbreviation: abbreviation.trim() || undefined,
    });

    setTeamName('');
    setKills('');
    setPlacement('');
    setKillMultiplier('1');
    setLogoUrl('');
    setAbbreviation('');
    setPlayerRows('');
  };

  const handleBulkAdd = () => {
    setBulkError('');

    const rows = bulkRows
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);

    if (rows.length === 0) {
      setBulkError('Paste at least one row');
      return;
    }

    const parsed: AddResultInput[] = [];

    for (let i = 0; i < rows.length; i += 1) {
      const cols = rows[i].split(',').map((value) => value.trim());

      if (cols.length < 3) {
        setBulkError(`Row ${i + 1} must be: Team Name, Kills, Placement[, Kill Multiplier]`);
        return;
      }

      const team = cols[0];
      const killsNum = parseInt(cols[1], 10);
      const placementNum = parseInt(cols[2], 10);
      const killMultiplierNum = cols[3] ? parseFloat(cols[3]) : 1;

      if (!team) {
        setBulkError(`Row ${i + 1} is missing a team name`);
        return;
      }

      if (Number.isNaN(killsNum) || killsNum < 0) {
        setBulkError(`Row ${i + 1} has invalid kills`);
        return;
      }

      if (Number.isNaN(placementNum) || placementNum <= 0) {
        setBulkError(`Row ${i + 1} has invalid placement`);
        return;
      }

      if (Number.isNaN(killMultiplierNum) || killMultiplierNum < 1) {
        setBulkError(`Row ${i + 1} has invalid kill multiplier`);
        return;
      }

      parsed.push({
        teamName: team,
        kills: killsNum,
        placement: placementNum,
        killMultiplier: killMultiplierNum,
      });
    }

    onBulkSubmit(parsed);
    setBulkRows('');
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

      <div>
        <label className="mb-2 block text-xs font-bold uppercase tracking-[0.25em] text-red-300">
          Placement
        </label>
        <input
          type="number"
          value={placement}
          onChange={(e) => setPlacement(e.target.value)}
          placeholder="1"
          min="1"
          className="w-full rounded-lg border border-red-900 bg-black px-4 py-3 font-mono font-bold text-red-100 placeholder:text-red-900 focus:border-red-500 focus:outline-none"
        />
      </div>

      <div>
        <label className="mb-2 block text-xs font-bold uppercase tracking-[0.25em] text-red-300">
          Kill Multiplier
        </label>
        <select
          value={killMultiplier}
          onChange={(e) => setKillMultiplier(e.target.value)}
          className="w-full rounded-lg border border-red-900 bg-black px-4 py-3 font-mono font-bold text-red-100 focus:border-red-500 focus:outline-none"
        >
          <option value="1">1.0x Normal Round</option>
          <option value="1.5">1.5x Boost Round</option>
          <option value="2">2.0x OCN Power Round</option>
        </select>
      </div>

      <div>
        <label className="mb-2 block text-xs font-bold uppercase tracking-[0.25em] text-red-300">
          Team Logo URL <span className="font-normal text-red-500">(Optional)</span>
        </label>
        <input
          type="url"
          value={logoUrl}
          onChange={(e) => setLogoUrl(e.target.value)}
          placeholder="https://example.com/logo.png"
          className="w-full rounded-lg border border-red-900 bg-black px-4 py-3 font-mono text-sm text-red-100 placeholder:text-red-900 focus:border-red-500 focus:outline-none"
        />
      </div>

      <div>
        <label className="mb-2 block text-xs font-bold uppercase tracking-[0.25em] text-red-300">
          Team Abbreviation <span className="font-normal text-red-500">(Optional)</span>
        </label>
        <input
          type="text"
          value={abbreviation}
          onChange={(e) => setAbbreviation(e.target.value.toUpperCase().slice(0, 3))}
          maxLength={3}
          placeholder="TX"
          className="w-full rounded-lg border border-red-900 bg-black px-4 py-3 font-mono font-bold text-red-100 placeholder:text-red-900 focus:border-red-500 focus:outline-none"
        />
      </div>

      <div>
        <label className="mb-2 block text-xs font-bold uppercase tracking-[0.25em] text-red-300">
          Squad Kill Feed <span className="font-normal text-red-500">(Optional)</span>
        </label>
        <textarea
          value={playerRows}
          onChange={(e) => setPlayerRows(e.target.value)}
          rows={4}
          placeholder="Raven, 4, Enemy 1|Enemy 2|Enemy 3|Enemy 4\nGhost, 2, Enemy 5|Enemy 6"
          className="w-full rounded-lg border border-red-900 bg-black px-4 py-3 font-mono text-xs text-red-100 placeholder:text-red-900 focus:border-red-500 focus:outline-none"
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
        <Check className="h-4 w-4" />
        Add Result
      </button>

      <div className="space-y-3 rounded-xl border border-red-900/80 bg-black/70 p-4">
        <p className="flex items-center gap-2 text-xs font-black uppercase tracking-[0.2em] text-red-400">
          <FileSpreadsheet className="h-4 w-4" />
          Bulk Upload
        </p>

        <textarea
          value={bulkRows}
          onChange={(e) => setBulkRows(e.target.value)}
          rows={6}
          placeholder="Team Soul, 10, 1, 1\nTeam 8Bit, 7, 2, 2"
          className="w-full rounded-lg border border-red-900 bg-black px-4 py-3 font-mono text-xs text-red-100 placeholder:text-red-900 focus:border-red-500 focus:outline-none"
        />

        {bulkError && (
          <div className="rounded-lg border border-red-700/70 bg-red-950/40 p-3 text-sm font-semibold text-red-300">
            {bulkError}
          </div>
        )}

        <button
          type="button"
          onClick={handleBulkAdd}
          className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-red-700 bg-black px-4 py-3 text-xs font-black uppercase tracking-[0.2em] text-red-300 transition hover:border-red-500 hover:text-red-100"
        >
          <Activity className="h-4 w-4" />
          Add Bulk Results
        </button>
      </div>
    </form>
  );
}
