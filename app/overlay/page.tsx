'use client';

import { useEffect, useMemo, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Reorder, motion } from 'framer-motion';
import { supabase } from '@/lib/supabase';
import { MatchRecord, Team, TournamentStanding } from '@/types/schema';
import TerminalSkeleton from '@/components/TerminalSkeleton';

interface StandingsResponse {
  teams: Team[];
  records: MatchRecord[];
  standings: TournamentStanding[];
}

interface OverlayRow extends TournamentStanding {
  team: Team;
}

const EMPTY_STANDINGS_RESPONSE: StandingsResponse = {
  teams: [],
  records: [],
  standings: [],
};

async function fetchStandingsData() {
  const response = await fetch('/api/standings', { cache: 'no-store' });
  const body = (await response.json()) as StandingsResponse & { error?: string };

  if (!response.ok) {
    throw new Error(body.error ?? 'Unable to load standings');
  }

  return body;
}

export default function OverlayPage() {
  const [rows, setRows] = useState<OverlayRow[]>([]);
  const queryClient = useQueryClient();

  const standingsQuery = useQuery({
    queryKey: ['standings'],
    queryFn: fetchStandingsData,
  });

  const data = standingsQuery.data ?? EMPTY_STANDINGS_RESPONSE;

  useEffect(() => {
    const channel = supabase
      .channel('overlay-live-updates')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'match_results' }, () => {
        void queryClient.invalidateQueries({ queryKey: ['standings'] });
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'teams' }, () => {
        void queryClient.invalidateQueries({ queryKey: ['standings'] });
      })
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [queryClient]);

  const standings = useMemo<OverlayRow[]>(() => {
    const teamsById = new Map(data.teams.map((team) => [team.id, team]));

    return data.standings
      .map((standing) => {
        const team = teamsById.get(standing.team_id);
        return team ? { ...standing, team } : null;
      })
      .filter((entry): entry is OverlayRow => Boolean(entry));
  }, [data]);

  useEffect(() => {
    setRows(standings);
  }, [standings]);

  return (
    <main className="overlay-root relative min-h-screen overflow-hidden bg-[#00ff00] px-6 py-5 text-white">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(255,255,255,0.12),transparent_35%),radial-gradient(circle_at_80%_10%,rgba(255,0,0,0.22),transparent_30%)]" />
      <section className="relative mx-auto max-w-4xl rounded-2xl border border-white/25 bg-black/72 p-4 backdrop-blur-sm">
        <p className="text-center text-[11px] font-black uppercase tracking-[0.3em] text-zinc-400">OCN Broadcast Overlay</p>
        <h1 className="text-center text-4xl font-black uppercase tracking-[0.2em] text-red-300">Live Standings</h1>

        {standingsQuery.isLoading && <TerminalSkeleton rows={8} />}
        {!standingsQuery.isLoading && (
          <Reorder.Group axis="y" values={rows} onReorder={setRows} className="mt-4 space-y-2">
          {rows.map((row, index) => (
            <Reorder.Item key={row.team_id} value={row} className="list-none">
              <motion.div
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ type: 'spring', stiffness: 280, damping: 28 }}
                className={`grid grid-cols-[64px_1fr_100px_90px_110px] items-center rounded-lg border bg-black/75 px-3 py-2 ${
                  index === 0 ? 'winner-glow border-amber-300/60' : 'border-red-800/50'
                }`}
              >
                <p className="font-mono text-2xl font-black text-red-300">{index + 1}</p>
                <p className="truncate pr-2 text-xl font-black uppercase tracking-[0.08em]">{row.team.name}</p>
                <p className="text-right font-mono text-lg font-bold text-zinc-100">{row.totalKills} K</p>
                <p className="text-right font-mono text-lg font-bold text-zinc-100">{row.totalWWCDs} W</p>
                <p className="text-right font-mono text-2xl font-black text-red-200">{row.totalPoints}</p>
              </motion.div>
            </Reorder.Item>
          ))}
          </Reorder.Group>
        )}
      </section>

      <div className="sponsor-ticker fixed inset-x-0 bottom-0 border-t border-red-500/60 bg-black/85 py-2">
        <motion.div
          initial={{ x: 0 }}
          animate={{ x: ['0%', '-50%'] }}
          transition={{ duration: 13, ease: 'linear', repeat: Infinity }}
          className="flex whitespace-nowrap"
        >
          {Array.from({ length: 12 }).map((_, index) => (
            <span
              key={index}
              className="px-8 text-lg font-black uppercase tracking-[0.2em] text-red-500 sponsor-pulse"
            >
              MAIN SPONSOR: ODDSOCEAN
            </span>
          ))}
        </motion.div>
      </div>
    </main>
  );
}
