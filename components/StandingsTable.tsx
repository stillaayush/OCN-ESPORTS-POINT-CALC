'use client';

import { Team } from '@/types';
import { Crown, Minus, Trash2, TrendingDown, TrendingUp, Trophy } from 'lucide-react';

interface StandingsTableProps {
  teams: Team[];
  onDeleteTeam: (teamId: string) => void;
  tableId: string;
  isPrintPreview?: boolean;
}

const getTeamInitials = (name: string, abbreviation?: string): string => {
  if (abbreviation) return abbreviation;
  return name
    .split(' ')
    .map((word) => word[0])
    .join('')
    .toUpperCase()
    .slice(0, 3);
};

export default function StandingsTable({
  teams,
  onDeleteTeam,
  tableId,
  isPrintPreview = false,
}: StandingsTableProps) {
  const sortedTeams = [...teams].sort((a, b) => a.rank - b.rank);
  const topFragger =
    sortedTeams.length > 0 ? [...sortedTeams].sort((a, b) => b.kills - a.kills)[0]?.id : '';
  const generatedDate = new Date().toLocaleDateString();

  const renderTrend = (trend: Team['trend']) => {
    if (trend === 'up') {
      return <TrendingUp className="h-4 w-4 text-emerald-400" aria-label="Moved up" />;
    }

    if (trend === 'down') {
      return <TrendingDown className="h-4 w-4 text-amber-400" aria-label="Moved down" />;
    }

    return <Minus className="h-4 w-4 text-red-400/80" aria-label="No change" />;
  };

  return (
    <section
      id={tableId}
      data-print-preview={isPrintPreview ? 'true' : 'false'}
      className="standings-print-surface relative rounded-xl border border-red-900/70 bg-black/80 p-4"
    >
      <div className="pointer-events-none absolute bottom-3 right-3 text-right text-[10px] font-black uppercase tracking-[0.2em] text-red-500/60">
        <p>OCN ESP CALC - Generated Results</p>
        <p>{generatedDate}</p>
      </div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-xl font-black uppercase tracking-[0.2em] text-red-500">
          <Trophy className="h-5 w-5" />
          Standings
        </h2>
        {isPrintPreview && (
          <span className="rounded-md border border-amber-500/70 bg-amber-950/50 px-2 py-1 text-[10px] font-black uppercase tracking-[0.2em] text-amber-200">
            Print Preview
          </span>
        )}
      </div>

      {sortedTeams.length === 0 ? (
        <div className="rounded-lg border border-red-900 bg-black px-4 py-8 text-center text-sm font-semibold uppercase tracking-wider text-red-800">
          No Results Yet
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="standings-table w-full min-w-170 border-collapse text-sm">
            <thead>
              <tr className="border-y-2 border-red-500 bg-black text-red-100">
                <th className="border-r border-red-700/80 px-4 py-3 text-left text-[11px] font-black uppercase tracking-[0.18em]">#</th>
                {!isPrintPreview && (
                  <th className="border-r border-red-700/80 px-4 py-3 text-left text-[11px] font-black uppercase tracking-[0.18em]">Trend</th>
                )}
                <th className="border-r border-red-700/80 px-4 py-3 text-left text-[11px] font-black uppercase tracking-[0.18em]">Team Name</th>
                <th className="border-r border-red-700/80 px-4 py-3 text-right text-[11px] font-black uppercase tracking-[0.18em]">Kills</th>
                <th className="border-r border-red-700/80 px-4 py-3 text-right text-[11px] font-black uppercase tracking-[0.18em]">Best Place</th>
                <th className="border-r border-red-700/80 px-4 py-3 text-right text-[11px] font-black uppercase tracking-[0.18em]">Placement Pts</th>
                <th className="border-r border-red-700/80 px-4 py-3 text-right text-[11px] font-black uppercase tracking-[0.18em]">Total</th>
                {!isPrintPreview && (
                  <th className="px-4 py-3 text-right text-[11px] font-black uppercase tracking-[0.18em]">Action</th>
                )}
              </tr>
            </thead>
            <tbody>
              {sortedTeams.map((team, index) => (
                <tr
                  key={team.id}
                  className={`border-b border-red-950/70 transition ${
                    isPrintPreview ? '' : 'hover:bg-red-900/10'
                  }`}
                >
                  <td className="px-4 py-3 font-mono font-bold text-red-300">{index + 1}</td>
                  {!isPrintPreview && <td className="px-4 py-3">{renderTrend(team.trend)}</td>}
                  <td className="px-4 py-3 font-bold uppercase tracking-wide text-red-100">
                    <div className="flex items-center gap-3">
                      {/* Team Logo or Placeholder */}
                      {team.logoUrl ? (
                        <img
                          src={team.logoUrl}
                          alt={`${team.name} logo`}
                          className="h-10 w-10 rounded object-cover"
                          onError={(e) => {
                            e.currentTarget.style.display = 'none';
                          }}
                        />
                      ) : (
                        <div className="flex h-10 w-10 items-center justify-center rounded-md border border-red-500 bg-red-950/60">
                          <span className="text-xs font-black uppercase tracking-widest text-red-300">
                            {getTeamInitials(team.name, team.abbreviation)}
                          </span>
                        </div>
                      )}
                      <span>{team.name}</span>
                      {team.id === topFragger && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/70 bg-amber-950/40 px-2 py-0.5 text-[10px] font-black uppercase tracking-wider text-amber-300">
                          <Crown className="h-3 w-3" />
                          Most Kills
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right font-mono font-bold text-red-200">{team.kills}</td>
                  <td className="px-4 py-3 text-right font-mono font-bold text-red-200">
                    {team.bestPlacement === Number.MAX_SAFE_INTEGER ? '-' : team.bestPlacement}
                  </td>
                  <td className="px-4 py-3 text-right font-mono font-bold text-red-300">
                    {team.placementPoints}
                  </td>
                  <td className="px-4 py-3 text-right font-mono font-black text-red-500">
                    {team.totalPoints}
                  </td>
                  {!isPrintPreview && (
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => onDeleteTeam(team.id)}
                        className="inline-flex items-center gap-1 rounded-md border border-red-900 bg-black px-2 py-1 text-[11px] font-bold uppercase tracking-wider text-red-300 transition hover:border-red-600 hover:text-red-100"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
