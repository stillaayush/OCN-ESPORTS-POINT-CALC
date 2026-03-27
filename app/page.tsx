'use client';

import { useState, useEffect } from 'react';
import { GameType, Team, MatchEntry } from '@/types';
import { GAME_CONFIGS, calculateMatchPoints } from '@/lib/games';
import ResultForm from '@/components/ResultForm';
import StandingsTable from '@/components/StandingsTable';
import SponsorSection from '@/components/SponsorSection';
import { Zap, Activity, BarChart3 } from 'lucide-react';

export default function Home() {
  const [currentGame, setCurrentGame] = useState<GameType>('BGMI');
  const [teams, setTeams] = useState<Map<string, Team>>(new Map());
  const [matches, setMatches] = useState<MatchEntry[]>([]);

  // Load from localStorage
  useEffect(() => {
    const savedTeams = localStorage.getItem('esports_teams');
    const savedMatches = localStorage.getItem('esports_matches');

    if (savedTeams) {
      try {
        const parsed = JSON.parse(savedTeams);
        setTeams(new Map(parsed));
      } catch (e) {
        console.error('Failed to parse teams:', e);
      }
    }

    if (savedMatches) {
      try {
        const parsed = JSON.parse(savedMatches);
        setMatches(parsed);
      } catch (e) {
        console.error('Failed to parse matches:', e);
      }
    }
  }, []);

  // Save to localStorage
  useEffect(() => {
    localStorage.setItem('esports_teams', JSON.stringify(Array.from(teams.entries())));
  }, [teams]);

  useEffect(() => {
    localStorage.setItem('esports_matches', JSON.stringify(matches));
  }, [matches]);

  const handleAddResult = (entry: MatchEntry) => {
    // Add match to list
    setMatches((prev) => [...prev, entry]);

    // Update or create team
    const teamKey = entry.teamId;
    const existingTeam = teams.get(teamKey);

    const matchPoints = calculateMatchPoints(entry.placement, entry.kills, entry.game);

    const updatedTeam: Team = {
      id: teamKey,
      name: entry.teamName,
      game: entry.game,
      totalKills: (existingTeam?.totalKills || 0) + entry.kills,
      totalPlacementPoints: (existingTeam?.totalPlacementPoints || 0) + (GAME_CONFIGS[entry.game].placementPoints[entry.placement] || 0),
      totalPoints: (existingTeam?.totalPoints || 0) + matchPoints,
      matches: [...(existingTeam?.matches || []), entry],
    };

    setTeams((prev) => new Map(prev).set(teamKey, updatedTeam));
  };

  const currentTeams = Array.from(teams.values()).filter((team) => team.game === currentGame);

  return (
    <main className="min-h-screen bg-black">
      {/* Background gradient effect */}
      <div className="fixed inset-0 bg-gradient-to-br from-slate-950 via-black to-slate-950 pointer-events-none" />
      <div className="fixed top-0 right-0 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl -z-10 pointer-events-none" />
      <div className="fixed bottom-0 left-0 w-96 h-96 bg-cyan-500/5 rounded-full blur-3xl -z-10 pointer-events-none" />

      {/* Header */}
      <header className="border-b border-cyan-500/20 bg-slate-950/40 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 py-6 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-br from-cyan-500 to-cyan-400 rounded-lg">
                <Zap className="w-6 h-6 text-black font-bold" />
              </div>
              <div>
                <h1 className="text-3xl font-black uppercase tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-cyan-300 to-cyan-400">
                  ESPORTS CALC
                </h1>
                <p className="text-xs text-cyan-300/70 font-semibold uppercase">TOURNAMENT POINTS ENGINE</p>
              </div>
            </div>

            {/* Game Tabs */}
            <div className="hidden sm:flex gap-2">
              {(['BGMI', 'Valorant', 'Free Fire'] as GameType[]).map((game) => (
                <button
                  key={game}
                  onClick={() => setCurrentGame(game)}
                  className={`px-4 py-2 rounded-lg font-black uppercase text-xs tracking-wider transition ${
                    currentGame === game
                      ? 'bg-gradient-to-r from-cyan-500 to-cyan-400 text-slate-950 shadow-lg shadow-cyan-500/50'
                      : 'bg-slate-900 text-cyan-300 border border-cyan-500/30 hover:border-cyan-500/60'
                  }`}
                >
                  {game}
                </button>
              ))}
            </div>
          </div>

          {/* Mobile Game Tabs */}
          <div className="sm:hidden mt-4 flex gap-2 overflow-x-auto">
            {(['BGMI', 'Valorant', 'Free Fire'] as GameType[]).map((game) => (
              <button
                key={game}
                onClick={() => setCurrentGame(game)}
                className={`px-3 py-2 rounded-lg font-bold text-xs tracking-wider transition flex-shrink-0 ${
                  currentGame === game
                    ? 'bg-gradient-to-r from-cyan-500 to-cyan-400 text-slate-950'
                    : 'bg-slate-900 text-cyan-300 border border-cyan-500/30'
                }`}
              >
                {game}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Form */}
          <div className="lg:col-span-1">
            <ResultForm onSubmit={handleAddResult} />
          </div>

          {/* Right Column - Standings & Stats */}
          <div className="lg:col-span-2 space-y-8">
            {/* Quick Stats */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 border border-cyan-500/20 rounded-lg p-4 hover:border-cyan-500/40 transition">
                <div className="flex items-center gap-2 mb-2">
                  <BarChart3 className="w-4 h-4 text-cyan-400" />
                  <p className="text-xs font-bold uppercase text-slate-400">Active Teams</p>
                </div>
                <p className="text-2xl font-black text-cyan-400">{currentTeams.length}</p>
              </div>

              <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 border border-cyan-500/20 rounded-lg p-4 hover:border-cyan-500/40 transition">
                <div className="flex items-center gap-2 mb-2">
                  <Activity className="w-4 h-4 text-cyan-400" />
                  <p className="text-xs font-bold uppercase text-slate-400">Total Matches</p>
                </div>
                <p className="text-2xl font-black text-cyan-400">
                  {matches.filter((m) => m.game === currentGame).length}
                </p>
              </div>

              <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 border border-cyan-500/20 rounded-lg p-4 hover:border-cyan-500/40 transition">
                <div className="flex items-center gap-2 mb-2">
                  <Zap className="w-4 h-4 text-cyan-400" />
                  <p className="text-xs font-bold uppercase text-slate-400">Total Kills</p>
                </div>
                <p className="text-2xl font-black text-cyan-400">
                  {currentTeams.reduce((sum, t) => sum + t.totalKills, 0)}
                </p>
              </div>
            </div>

            {/* Standings Table */}
            <div className="bg-gradient-to-br from-slate-950 via-slate-900 to-black rounded-lg border border-cyan-500/20 p-6 shadow-lg shadow-cyan-500/5">
              <StandingsTable teams={currentTeams} game={currentGame} />
            </div>
          </div>
        </div>
      </div>

      {/* Sponsor Section */}
      <SponsorSection />

      {/* Footer */}
      <footer className="border-t border-cyan-500/20 bg-slate-950/40 backdrop-blur-md mt-12 py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-xs text-slate-400 font-semibold uppercase tracking-widest">
            ESPORTS POINT CALCULATOR v1.0
          </p>
          <p className="text-xs text-slate-600 mt-2">Your tournament points engine</p>
        </div>
      </footer>
    </main>
  );
}
