'use client';

import { useMemo, useState } from 'react';
import { Activity, Swords, Trophy } from 'lucide-react';
import ResultForm from '@/components/ResultForm';
import StandingsTable from '@/components/StandingsTable';
import { AddResultInput, GameType, Team } from '@/types';
import { getPlacementPoints, getValorantResultPoints } from '@/lib/games';

export default function Home() {
  const [currentGame, setCurrentGame] = useState<GameType>('BGMI');
  const [teamsByGame, setTeamsByGame] = useState<Record<GameType, Team[]>>({
    BGMI: [],
    Valorant: [],
    'Free Fire': [],
  });

  const activeTeams = teamsByGame[currentGame];

  const totalKills = useMemo(
    () => activeTeams.reduce((sum, team) => sum + team.kills, 0),
    [activeTeams]
  );

  const handleAddResult = (result: AddResultInput) => {
    setTeamsByGame((prev) => {
      const currentList = prev[currentGame];
      const id = `${currentGame}-${result.teamName.toLowerCase().replace(/\s+/g, '-')}`;
      const existing = currentList.find((team) => team.id === id);

      const mergedList = existing
        ? currentList.map((team) =>
            team.id === id ? { ...team, kills: team.kills + result.kills } : team
          )
        : [
            ...currentList,
            {
              id,
              name: result.teamName,
              kills: result.kills,
              placementPoints: 0,
              totalPoints: 0,
            },
          ];

      const byKills = [...mergedList].sort((a, b) => b.kills - a.kills);

      const recalculated = byKills.map((team, index) => {
        const placement = index + 1;
        const placementPoints =
          currentGame === 'Valorant'
            ? getValorantResultPoints(team.kills)
            : getPlacementPoints(currentGame, placement);

        const totalPoints = placementPoints + team.kills;

        return {
          ...team,
          placementPoints,
          totalPoints,
        };
      });

      return {
        ...prev,
        [currentGame]: recalculated,
      };
    });
  };

  return (
    <main className="min-h-screen px-4 py-8 sm:px-8 lg:px-12">
      <header className="mx-auto mb-8 max-w-6xl rounded-2xl border border-red-900/70 bg-black/70 p-6 backdrop-blur-sm">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-4xl font-black italic uppercase tracking-[0.2em] text-[#ff0000] sm:text-5xl">
              RED EYE CALC
            </h1>
            <p className="mt-2 text-xs font-semibold uppercase tracking-[0.28em] text-red-300">
              SYSTEM_STATUS: ACTIVE // MULTI_GAME_ENGINE_READY
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {(['BGMI', 'Valorant', 'Free Fire'] as GameType[]).map((game) => (
              <button
                key={game}
                onClick={() => setCurrentGame(game)}
                className={`rounded-lg border px-4 py-2 text-xs font-black uppercase tracking-[0.2em] transition ${
                  currentGame === game
                    ? 'border-red-500 bg-red-600 text-black'
                    : 'border-red-900 bg-black text-red-300 hover:border-red-600'
                }`}
              >
                {game}
              </button>
            ))}
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-[360px_minmax(0,1fr)]">
        <aside className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-red-900/70 bg-black/70 p-4">
              <p className="mb-2 flex items-center gap-2 text-[11px] font-black uppercase tracking-[0.2em] text-red-400">
                <Trophy className="h-4 w-4" />
                Teams
              </p>
              <p className="font-mono text-2xl font-black text-red-100">{activeTeams.length}</p>
            </div>
            <div className="rounded-xl border border-red-900/70 bg-black/70 p-4">
              <p className="mb-2 flex items-center gap-2 text-[11px] font-black uppercase tracking-[0.2em] text-red-400">
                <Swords className="h-4 w-4" />
                Kills
              </p>
              <p className="font-mono text-2xl font-black text-red-100">{totalKills}</p>
            </div>
          </div>

          <div className="rounded-xl border border-red-900/70 bg-black/70 p-4">
            <p className="mb-2 flex items-center gap-2 text-[11px] font-black uppercase tracking-[0.2em] text-red-400">
              <Activity className="h-4 w-4" />
              Active Profile
            </p>
            <p className="text-lg font-black uppercase tracking-[0.2em] text-red-200">{currentGame}</p>
          </div>

          <div>
            <ResultForm onSubmit={handleAddResult} />
          </div>
        </aside>

        <section>
          <StandingsTable teams={activeTeams} />
        </section>
      </div>
    </main>
  );
}
