'use client';

import { useState } from 'react';
import { GameType, MatchEntry } from '@/types';
import { GAME_CONFIGS, validateMatchData } from '@/lib/games';
import { ChevronDown, AlertCircle, CheckCircle } from 'lucide-react';

interface ResultFormProps {
  onSubmit: (entry: MatchEntry) => void;
  teamName?: string;
}

export default function ResultForm({ onSubmit, teamName = '' }: ResultFormProps) {
  const [game, setGame] = useState<GameType>('BGMI');
  const [team, setTeam] = useState<string>(teamName);
  const [placement, setPlacement] = useState<string>('');
  const [kills, setKills] = useState<string>('');
  const [error, setError] = useState<string>('');
  const [success, setSuccess] = useState<boolean>(false);

  const gameConfig = GAME_CONFIGS[game];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess(false);

    // Validation
    if (!team.trim()) {
      setError('Team name is required');
      return;
    }

    const placementNum = parseInt(placement, 10);
    const killsNum = parseInt(kills, 10);

    if (!placement || isNaN(placementNum)) {
      setError('Placement is required');
      return;
    }

    if (kills === '' || isNaN(killsNum)) {
      setError('Kills is required');
      return;
    }

    // Validate data
    const validation = validateMatchData(placementNum, killsNum, game);
    if (!validation.valid) {
      setError(validation.error || 'Invalid input');
      return;
    }

    // Create entry
    const entry: MatchEntry = {
      id: `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      teamId: `${team}_${game}`,
      teamName: team,
      game: game,
      placement: placementNum,
      kills: killsNum,
      matchNumber: Math.floor(Math.random() * 1000),
      timestamp: new Date(),
    };

    onSubmit(entry);
    setSuccess(true);
    setTeam('');
    setPlacement('');
    setKills('');

    // Clear success message
    setTimeout(() => setSuccess(false), 3000);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-5 bg-gradient-to-br from-slate-900 via-slate-800 to-black rounded-lg border border-cyan-500/20 p-6 shadow-lg shadow-cyan-500/10"
    >
      <h2 className="text-xl font-black uppercase tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-cyan-300">
        ➕ Add Match Result
      </h2>

      {/* Game Selection */}
      <div>
        <label className="block text-xs font-bold uppercase text-cyan-300 mb-2">
          Game
        </label>
        <div className="relative">
          <select
            value={game}
            onChange={(e) => setGame(e.target.value as GameType)}
            className="w-full px-4 py-3 bg-slate-800 border border-cyan-500/30 text-white rounded-lg appearance-none cursor-pointer font-semibold hover:border-cyan-500/60 focus:outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20 transition"
          >
            <option value="BGMI">🎮 BGMI</option>
            <option value="Valorant">⚔️ VALORANT</option>
            <option value="Free Fire">🔥 FREE FIRE</option>
          </select>
          <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-cyan-400 pointer-events-none" />
        </div>
      </div>

      {/* Team Name */}
      <div>
        <label className="block text-xs font-bold uppercase text-cyan-300 mb-2">
          Team Name
        </label>
        <input
          type="text"
          value={team}
          onChange={(e) => setTeam(e.target.value)}
          placeholder="Enter team name"
          className="w-full px-4 py-3 bg-slate-800 border border-cyan-500/30 text-white rounded-lg placeholder-slate-500 font-medium focus:outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20 transition"
        />
      </div>

      {/* Placement */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-bold uppercase text-cyan-300 mb-2">
            Placement
          </label>
          <input
            type="number"
            value={placement}
            onChange={(e) => setPlacement(e.target.value)}
            placeholder="1-32"
            min="1"
            max={gameConfig.maxTeams}
            className="w-full px-4 py-3 bg-slate-800 border border-cyan-500/30 text-white rounded-lg placeholder-slate-500 font-medium focus:outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20 transition"
          />
        </div>

        {/* Kills */}
        <div>
          <label className="block text-xs font-bold uppercase text-cyan-300 mb-2">
            Kills
          </label>
          <input
            type="number"
            value={kills}
            onChange={(e) => setKills(e.target.value)}
            placeholder="0+"
            min="0"
            className="w-full px-4 py-3 bg-slate-800 border border-cyan-500/30 text-white rounded-lg placeholder-slate-500 font-medium focus:outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20 transition"
          />
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="flex items-center gap-2 bg-red-950/40 border border-red-500/50 rounded-lg p-3 text-red-400 text-sm font-medium">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          {error}
        </div>
      )}

      {/* Success Message */}
      {success && (
        <div className="flex items-center gap-2 bg-emerald-950/40 border border-emerald-500/50 rounded-lg p-3 text-emerald-400 text-sm font-medium">
          <CheckCircle className="w-4 h-4 flex-shrink-0" />
          Result added successfully!
        </div>
      )}

      {/* Submit Button */}
      <button
        type="submit"
        className="w-full py-3 mt-4 bg-gradient-to-r from-cyan-500 to-cyan-400 hover:from-cyan-400 hover:to-cyan-300 text-slate-950 font-black uppercase tracking-wider rounded-lg shadow-lg shadow-cyan-500/50 hover:shadow-cyan-500/70 transition transform hover:scale-105 active:scale-95"
      >
        Submit Result
      </button>
    </form>
  );
}
