'use client';

import { Team } from '@/types';
import { Trophy } from 'lucide-react';

interface StandingsTableProps {
  teams: Team[];
}

export default function StandingsTable({ teams }: StandingsTableProps) {
  const sortedTeams = [...teams].sort((a, b) => b.totalPoints - a.totalPoints);

  return (
    <section className="rounded-xl border border-red-900/70 bg-black/70 p-4">
      <h2 className="mb-4 flex items-center gap-2 text-xl font-black uppercase tracking-[0.2em] text-red-500">
        <Trophy className="h-5 w-5" />
        Standings
      </h2>

      {sortedTeams.length === 0 ? (
        <div className="rounded-lg border border-red-900 bg-black px-4 py-8 text-center text-sm font-semibold uppercase tracking-wider text-red-800">
          No Results Yet
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-170 border-collapse text-sm">
            <thead>
              <tr className="bg-red-600 text-black">
                <th className="px-4 py-3 text-left font-black uppercase tracking-wider">#</th>
                <th className="px-4 py-3 text-left font-black uppercase tracking-wider">Team Name</th>
                <th className="px-4 py-3 text-right font-black uppercase tracking-wider">Kills</th>
                <th className="px-4 py-3 text-right font-black uppercase tracking-wider">Placement Pts</th>
                <th className="px-4 py-3 text-right font-black uppercase tracking-wider">Total</th>
              </tr>
            </thead>
            <tbody>
              {sortedTeams.map((team, index) => (
                <tr
                  key={team.id}
                  className="border-b border-red-950/70 transition hover:bg-red-900/10"
                >
                  <td className="px-4 py-3 font-mono font-bold text-red-300">{index + 1}</td>
                  <td className="px-4 py-3 font-bold uppercase tracking-wide text-red-100">{team.name}</td>
                  <td className="px-4 py-3 text-right font-mono font-bold text-red-200">{team.kills}</td>
                  <td className="px-4 py-3 text-right font-mono font-bold text-red-300">
                    {team.placementPoints}
                  </td>
                  <td className="px-4 py-3 text-right font-mono font-black text-red-500">
                    {team.totalPoints}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
