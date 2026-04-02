'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from 'recharts';
import { MatchRecord, Team, TeamPlayer, TournamentStanding } from '@/types/schema';

interface AnalyticsModalProps {
  open: boolean;
  team: Team | null;
  standing: TournamentStanding | null;
  records: MatchRecord[];
  onClose: () => void;
}

function calculateConsistencyScore(ranks: number[]): number {
  if (ranks.length <= 1) {
    return 100;
  }

  const avg = ranks.reduce((sum, rank) => sum + rank, 0) / ranks.length;
  const variance = ranks.reduce((sum, rank) => sum + (rank - avg) ** 2, 0) / ranks.length;
  const stdDev = Math.sqrt(variance);

  return Math.max(0, Math.round(100 - stdDev * 10));
}

function getMvp(players: TeamPlayer[]) {
  if (players.length === 0) {
    return null;
  }

  return [...players].sort((a, b) => {
    const aDamage = a.damage ?? a.kills * 100;
    const bDamage = b.damage ?? b.kills * 100;
    const aScore = a.kills * 0.7 + (aDamage / 100) * 0.3;
    const bScore = b.kills * 0.7 + (bDamage / 100) * 0.3;

    return bScore - aScore;
  })[0];
}

export default function AnalyticsModal({ open, team, standing, records, onClose }: AnalyticsModalProps) {
  const teamRecords = team ? records.filter((record) => record.team_id === team.id) : [];
  const sortedRecords = [...teamRecords].sort((a, b) => a.match_number - b.match_number);
  const lastFive = sortedRecords.slice(-5);
  const latestMatch = sortedRecords[sortedRecords.length - 1] ?? null;
  const totalKills = standing?.totalKills ?? 0;
  const avgRank = standing?.averageRank ?? 16;
  const consistency = calculateConsistencyScore(sortedRecords.map((entry) => entry.rank));

  const radarData = [
    {
      metric: 'Aggression',
      value: Math.min(100, totalKills * 2),
    },
    {
      metric: 'Survival',
      value: Math.max(0, Math.round(((17 - avgRank) / 16) * 100)),
    },
    {
      metric: 'Consistency',
      value: consistency,
    },
  ];

  const players = team?.players ?? [];
  const mvp = getMvp(players);
  const currentMatchBreakdown =
    latestMatch?.player_kills?.map((entry) => ({
      player: players.find((player) => player.name === entry.player_name) ?? {
        name: entry.player_name,
        kills: 0,
        damage: 0,
      },
      currentMatchKills: entry.kills,
    })) ?? [];
  const matchMvp =
    currentMatchBreakdown.length > 0
      ? [...currentMatchBreakdown].sort((a, b) => b.currentMatchKills - a.currentMatchKills)[0]
      : null;

  return (
    <AnimatePresence>
      {open && team && standing && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            className="w-full max-w-4xl rounded-2xl border border-red-700/70 bg-[#070707] p-6"
            initial={{ scale: 0.95, y: 30, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.95, y: 20, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 240, damping: 22 }}
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="text-2xl font-black uppercase tracking-[0.16em] text-red-300">{team.name}</h3>
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-zinc-400">Deep Analytics Panel</p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="rounded-md border border-red-800 px-3 py-1 text-xs font-black uppercase tracking-[0.2em] text-red-300 hover:border-red-500"
              >
                Close
              </button>
            </div>

            <div className="grid gap-4 lg:grid-cols-2">
              <div className="rounded-xl border border-red-900/60 bg-black/60 p-4">
                <p className="mb-3 text-xs font-black uppercase tracking-[0.2em] text-red-400">Performance Radar</p>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart data={radarData}>
                      <PolarGrid stroke="#3f3f46" />
                      <PolarAngleAxis dataKey="metric" tick={{ fill: '#fca5a5', fontSize: 12 }} />
                      <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
                      <Radar dataKey="value" stroke="#ef4444" fill="#ef4444" fillOpacity={0.4} />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="rounded-xl border border-red-900/60 bg-black/60 p-4">
                <p className="mb-3 text-xs font-black uppercase tracking-[0.2em] text-red-400">Player Breakdown (Current Match)</p>
                <div className="space-y-2">
                  {currentMatchBreakdown.length === 0 && (
                    <p className="text-sm text-zinc-400">No player kill data recorded for the latest match.</p>
                  )}
                  {currentMatchBreakdown.map(({ player, currentMatchKills: playerMatchKills }) => {
                    const contribution = totalKills > 0 ? (player.kills / totalKills) * standing.totalPoints : 0;
                    const isMatchMvp = matchMvp?.player.name === player.name;

                    return (
                      <div
                        key={player.id ?? player.name}
                        className="flex items-center justify-between rounded-md border border-zinc-800 px-3 py-2"
                      >
                        <div>
                          <p className="font-bold uppercase tracking-wide text-zinc-100">{player.name}</p>
                          <p className="text-xs text-zinc-500">
                            Match Kills: {playerMatchKills} | Total Kills: {player.kills}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-mono font-black text-red-300">{contribution.toFixed(1)} pts</p>
                          {isMatchMvp && (
                            <p className="text-[11px] font-black uppercase tracking-[0.12em] text-amber-300">Match MVP</p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {mvp && (
                  <div className="mt-4 rounded-lg border border-amber-600/70 bg-amber-950/30 p-3">
                    <p className="text-[11px] font-black uppercase tracking-[0.2em] text-amber-300">MVP</p>
                    <p className="text-lg font-black uppercase tracking-[0.12em] text-amber-100">{mvp.name}</p>
                    <p className="text-xs text-amber-200">Weighted Kill/Damage Ratio Leader</p>
                  </div>
                )}
              </div>
            </div>

            <div className="mt-4 rounded-xl border border-red-900/60 bg-black/60 p-4">
              <p className="mb-3 text-xs font-black uppercase tracking-[0.2em] text-red-400">Match Timeline (Last 5)</p>
              <div className="grid gap-2 sm:grid-cols-5">
                {lastFive.length === 0 && <p className="text-sm text-zinc-400">No recent matches.</p>}
                {lastFive.map((entry) => (
                  <div key={entry.id} className="rounded-md border border-zinc-800 p-3 text-center">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">Match {entry.match_number}</p>
                    <p className="text-xl font-black text-red-200">#{entry.rank}</p>
                    <p className="text-xs text-zinc-400">{entry.kills} kills</p>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
