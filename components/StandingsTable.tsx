'use client';

import { Team, GameType } from '@/types';
import { Zap, Crosshair, Trophy } from 'lucide-react';

interface StandingsTableProps {
  teams: Team[];
  game: GameType;
}

export default function StandingsTable({ teams, game }: StandingsTableProps) {
  // Sort teams by total points descending
  const sortedTeams = [...teams].sort((a, b) => b.totalPoints - a.totalPoints);

  const getMedalEmoji = (rank: number) => {
    if (rank === 1) return '🥇';
    if (rank === 2) return '🥈';
    if (rank === 3) return '🥉';
    return '';
  };

  const getRankBadgeColor = (rank: number) => {
    if (rank === 1) return 'from-yellow-400 to-yellow-300 text-yellow-950';
    if (rank === 2) return 'from-slate-300 to-slate-200 text-slate-950';
    if (rank === 3) return 'from-orange-400 to-orange-300 text-orange-950';
    return 'from-cyan-500/30 to-cyan-400/20 text-cyan-300';
  };

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-black uppercase tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-cyan-300 flex items-center gap-2">
        <Trophy className="w-6 h-6 text-yellow-400" />
        Standings - {game}
      </h2>

      {sortedTeams.length === 0 ? (
        <div className="text-center py-8 bg-slate-900/50 border border-cyan-500/20 rounded-lg">
          <p className="text-slate-400 font-semibold">No teams yet. Add match results to see standings.</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-slate-900 border-b-2 border-cyan-500/50">
                <th className="px-4 py-3 text-left text-xs font-black uppercase text-cyan-300 tracking-wider">
                  Rank
                </th>
                <th className="px-4 py-3 text-left text-xs font-black uppercase text-cyan-300 tracking-wider">
                  Team Name
                </th>
                <th className="px-4 py-3 text-center text-xs font-black uppercase text-cyan-300 tracking-wider">
                  <Crosshair className="w-4 h-4 inline mr-1" />
                  Kills
                </th>
                <th className="px-4 py-3 text-center text-xs font-black uppercase text-cyan-300 tracking-wider">
                  <Zap className="w-4 h-4 inline mr-1" />
                  Placement Pts
                </th>
                <th className="px-4 py-3 text-right text-xs font-black uppercase text-cyan-300 tracking-wider">
                  Total Points
                </th>
                <th className="px-4 py-3 text-center text-xs font-black uppercase text-cyan-300 tracking-wider">
                  Matches
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-cyan-500/20">
              {sortedTeams.map((team, index) => {
                const rank = index + 1;
                const medal = getMedalEmoji(rank);
                const badgeColor = getRankBadgeColor(rank);

                return (
                  <tr
                    key={team.id}
                    className="bg-slate-900/50 hover:bg-slate-800/50 transition border-b border-slate-800/50 group"
                  >
                    {/* Rank */}
                    <td className="px-4 py-3">
                      <div
                        className={`inline-flex items-center justify-center gap-1 px-3 py-2 rounded-lg font-black text-sm bg-gradient-to-r ${badgeColor}`}
                      >
                        {medal && <span>{medal}</span>}
                        <span>#{rank}</span>
                      </div>
                    </td>

                    {/* Team Name */}
                    <td className="px-4 py-3">
                      <p className="font-bold text-sm text-white group-hover:text-cyan-300 transition uppercase">
                        {team.name}
                      </p>
                    </td>

                    {/* Kills */}
                    <td className="px-4 py-3 text-center">
                      <p className="font-black text-lg text-cyan-400">{team.totalKills}</p>
                    </td>

                    {/* Placement Points */}
                    <td className="px-4 py-3 text-center">
                      <p className="font-bold text-sm text-yellow-300">{team.totalPlacementPoints}</p>
                    </td>

                    {/* Total Points */}
                    <td className="px-4 py-3 text-right">
                      <p className="font-black text-lg text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-cyan-300">
                        {team.totalPoints}
                      </p>
                    </td>

                    {/* Match Count */}
                    <td className="px-4 py-3 text-center">
                      <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-slate-800 text-slate-300 font-bold text-xs">
                        {team.matches.length}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Stats Summary */}
      {sortedTeams.length > 0 && (
        <div className="grid grid-cols-3 gap-3 mt-6">
          <div className="bg-gradient-to-br from-slate-900 to-slate-800 border border-cyan-500/20 rounded-lg p-4">
            <p className="text-xs font-bold uppercase text-cyan-300 mb-1">Total Teams</p>
            <p className="text-2xl font-black text-white">{sortedTeams.length}</p>
          </div>
          <div className="bg-gradient-to-br from-slate-900 to-slate-800 border border-cyan-500/20 rounded-lg p-4">
            <p className="text-xs font-bold uppercase text-cyan-300 mb-1">Total Matches</p>
            <p className="text-2xl font-black text-white">
              {sortedTeams.reduce((sum, team) => sum + team.matches.length, 0)}
            </p>
          </div>
          <div className="bg-gradient-to-br from-slate-900 to-slate-800 border border-cyan-500/20 rounded-lg p-4">
            <p className="text-xs font-bold uppercase text-cyan-300 mb-1">Total Kills</p>
            <p className="text-2xl font-black text-cyan-400">
              {sortedTeams.reduce((sum, team) => sum + team.totalKills, 0)}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
