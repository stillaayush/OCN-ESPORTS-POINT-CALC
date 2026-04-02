'use client';

import { useEffect, useMemo, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Reorder, motion } from 'framer-motion';
import { toPng } from 'html-to-image';
import { Crown, Download, Network, Radar, Zap } from 'lucide-react';
import AnalyticsModal from '@/components/AnalyticsModal';
import LeaderboardErrorBoundary from '@/components/LeaderboardErrorBoundary';
import TerminalSkeleton from '@/components/TerminalSkeleton';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import { MatchRecord, Team, TournamentStanding } from '@/types/schema';

interface StandingsResponse {
  teams: Team[];
  records: MatchRecord[];
  standings: TournamentStanding[];
}

interface StandingWithTeam extends TournamentStanding {
  team: Team;
}

async function fetchStandingsData() {
  const response = await fetch('/api/standings', { cache: 'no-store' });
  const body = (await response.json()) as StandingsResponse & { error?: string };

  if (!response.ok) {
    throw new Error(body.error ?? 'Unable to load standings');
  }

  return body;
}

function ConnectingScreen() {
  const statusLines = ['BOOTING OCN VISUAL ENGINE', 'WAITING FOR SUPABASE LINK', 'NEURAL OVERLAY STANDBY'];

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-8 text-white">
      <section className="cyber-glass relative w-full max-w-4xl rounded-[28px] border border-white/10 px-6 py-8 shadow-[0_0_70px_rgba(0,0,0,0.35)] sm:px-10">
        <div className="mb-6 flex items-center justify-between text-[10px] font-black uppercase tracking-[0.42em] text-white/70">
          <span>OCN Broadcast System</span>
          <span>SECURE LINK</span>
        </div>
        <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr] lg:items-center">
          <div>
            <p className="text-[11px] font-black uppercase tracking-[0.4em] text-red-300/90">
              Connecting to OCN Neural Link...
            </p>
            <h1 className="mt-4 max-w-2xl text-4xl font-black uppercase leading-[0.95] text-white sm:text-6xl">
              Live standings are loading from the broadcast core.
            </h1>
            <p className="mt-5 max-w-xl text-sm font-medium uppercase tracking-[0.16em] text-white/70 sm:text-base">
              The leaderboard unlocks automatically once the Supabase URL and anon key are provided.
            </p>
          </div>
          <div className="rounded-3xl border border-white/10 bg-black/55 p-5 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.04)]">
            <div className="mb-4 flex items-center gap-3 border-b border-white/10 pb-4 text-red-300">
              <Network className="h-5 w-5" />
              <span className="text-xs font-black uppercase tracking-[0.3em]">Connection Status</span>
            </div>
            <div className="space-y-3 font-mono text-sm uppercase tracking-[0.16em] text-white/80">
              {statusLines.map((line) => (
                <p key={line} className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-4 py-3">
                  <span>{line}</span>
                  <span className="text-red-300">OK</span>
                </p>
              ))}
            </div>
            <div className="mt-5 flex items-center gap-3 text-red-300">
              <Zap className="h-4 w-4" />
              <p className="text-[10px] font-black uppercase tracking-[0.35em]">
                Add your Supabase URL and anon key in <span className="text-white">.env.local</span>
              </p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

export default function Home() {
  const [selectedTeamId, setSelectedTeamId] = useState<string>('');
  const [isExporting, setIsExporting] = useState(false);
  const [rows, setRows] = useState<StandingWithTeam[]>([]);
  const queryClient = useQueryClient();

  const standingsQuery = useQuery({
    queryKey: ['standings'],
    queryFn: fetchStandingsData,
    enabled: isSupabaseConfigured,
  });

  const data =
    standingsQuery.data ??
    ({
      teams: [],
      records: [],
      standings: [],
    } as StandingsResponse);

  useEffect(() => {
    if (!isSupabaseConfigured) {
      return;
    }

    const channel = supabase
      .channel('public-standings-live')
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
  }, [queryClient, isSupabaseConfigured]);

  const standings = useMemo<StandingWithTeam[]>(() => {
    const teamsById = new Map(data.teams.map((team) => [team.id, team]));

    return data.standings
      .map((standing) => {
        const team = teamsById.get(standing.team_id);
        return team ? { ...standing, team } : null;
      })
      .filter((entry): entry is StandingWithTeam => Boolean(entry));
  }, [data.standings, data.teams]);

  useEffect(() => {
    setRows(standings);
  }, [standings]);

  const selectedStanding = rows.find((standing) => standing.team_id === selectedTeamId) ?? null;
  const selectedTeam = selectedStanding?.team ?? null;

  const fragLeaders = useMemo(() => {
    if (data.records.length === 0) {
      return [] as Array<{ player: string; kills: number; team: string }>;
    }

    const latestMatchNumber = Math.max(...data.records.map((record) => record.match_number));
    const latestRecords = data.records.filter((record) => record.match_number === latestMatchNumber);
    const leaders = latestRecords.flatMap((record) => {
      const teamName = data.teams.find((team) => team.id === record.team_id)?.name ?? 'TEAM';
      return (record.player_kills ?? []).map((entry) => ({
        player: entry.player_name,
        kills: entry.kills,
        team: teamName,
      }));
    });

    return leaders.sort((a, b) => b.kills - a.kills).slice(0, 5);
  }, [data.records, data.teams]);

  const handleDownloadResults = async () => {
    const node = document.getElementById('ocn-leaderboard-capture');

    if (!node) {
      return;
    }

    try {
      setIsExporting(true);
      const image = await toPng(node, {
        cacheBust: true,
        pixelRatio: 2,
        backgroundColor: '#020202',
      });

      const link = document.createElement('a');
      link.href = image;
      link.download = `ocn-oddsocean-results-${Date.now()}.png`;
      link.click();
    } finally {
      setIsExporting(false);
    }
  };

  if (!isSupabaseConfigured) {
    return <ConnectingScreen />;
  }

  return (
    <main className="min-h-screen overflow-hidden px-4 pb-24 pt-6 text-white sm:px-6 lg:px-10">
      <LeaderboardErrorBoundary>
        <div className="mx-auto flex max-w-7xl flex-col gap-5">
          <div className="overflow-hidden rounded-full border border-white/10 bg-black/70 py-3 shadow-[0_0_26px_rgba(0,0,0,0.2)]">
            <motion.div
              initial={{ x: 0 }}
              animate={{ x: ['0%', '-50%'] }}
              transition={{ duration: 18, ease: 'linear', repeat: Infinity }}
              className="flex w-max items-center whitespace-nowrap text-[11px] font-black uppercase tracking-[0.3em] text-red-300"
            >
              {fragLeaders.length > 0 ? (
                [...fragLeaders, ...fragLeaders].map((leader, index) => (
                  <span key={`${leader.player}-${index}`} className="px-8">
                    TOP FRAGGERS: {leader.player} / {leader.team} / {leader.kills} KILLS
                  </span>
                ))
              ) : (
                <span className="px-8">TOP FRAGGERS WILL APPEAR WHEN PLAYER KILL DATA IS AVAILABLE</span>
              )}
            </motion.div>
          </div>

          <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.42em] text-white/55">OCN Broadcast Leaderboard</p>
              <h1 className="mt-2 text-4xl font-black uppercase leading-none text-white sm:text-6xl">
                Live Standings
              </h1>
            </div>
            <button
              type="button"
              onClick={() => void handleDownloadResults()}
              disabled={isExporting}
              className="inline-flex items-center gap-2 self-start rounded-full border border-white/10 bg-white/5 px-4 py-3 text-[11px] font-black uppercase tracking-[0.26em] text-white transition duration-300 hover:border-red-400/50 hover:bg-red-500/10 disabled:opacity-60"
            >
              <Download className="h-4 w-4" />
              {isExporting ? 'Generating Graphic...' : 'Download Results'}
            </button>
          </section>

          {standingsQuery.isLoading && <TerminalSkeleton rows={12} />}
          {standingsQuery.isError && (
            <div className="mx-auto mt-6 max-w-2xl rounded-2xl border border-red-500/30 bg-red-500/10 p-4 text-center text-sm text-white">
              {standingsQuery.error instanceof Error ? standingsQuery.error.message : 'Unable to load standings'}
            </div>
          )}

          {!standingsQuery.isLoading && !standingsQuery.isError && (
            <section
              id="ocn-leaderboard-capture"
              className="cyber-glass relative overflow-hidden rounded-[28px] border border-white/10 p-4 shadow-[0_24px_80px_rgba(0,0,0,0.35)] sm:p-5"
            >
              <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(135deg,rgba(239,68,68,0.08),transparent_40%,rgba(255,255,255,0.03))]" />
              <div className="relative flex items-center justify-between border-b border-white/10 pb-4">
                <div>
                  <p className="text-[10px] font-black uppercase tracking-[0.4em] text-white/55">Real-time standings</p>
                  <p className="mt-2 text-xs font-black uppercase tracking-[0.24em] text-red-300">
                    15-point placement system · kills + placement points
                  </p>
                </div>
                <div className="hidden items-center gap-2 rounded-full border border-white/10 bg-black/55 px-4 py-2 text-[10px] font-black uppercase tracking-[0.3em] text-white/70 sm:flex">
                  <Radar className="h-4 w-4 text-red-400" />
                  Live broadcast feed
                </div>
              </div>

              <Reorder.Group axis="y" values={rows} onReorder={setRows} className="mt-5 space-y-3">
                {rows.map((entry, index) => {
                  const isChampion = index === 0;

                  return (
                    <Reorder.Item key={entry.team_id} value={entry} className="list-none">
                      <motion.div
                        layout
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ type: 'spring', stiffness: 260, damping: 24 }}
                        className={`cyber-glass grid grid-cols-[72px_1fr_100px_120px] items-center gap-3 rounded-[22px] border px-4 py-4 shadow-[0_20px_50px_rgba(0,0,0,0.25)] sm:grid-cols-[88px_1fr_110px_120px_120px] ${
                          isChampion ? 'winner-glow border-red-500/80' : 'border-white/10'
                        }`}
                      >
                        <div className="flex items-center gap-2 font-mono text-3xl font-black text-white">
                          <span className="text-red-300">{index + 1}</span>
                          {isChampion && <Crown className="h-5 w-5 text-red-300" />}
                        </div>
                        <button type="button" onClick={() => setSelectedTeamId(entry.team_id)} className="min-w-0 text-left">
                          <p className="truncate text-[15px] font-black uppercase tracking-[0.18em] text-white sm:text-xl">
                            {entry.team.name}
                          </p>
                          {isChampion && (
                            <p className="mt-1 text-[10px] font-black uppercase tracking-[0.28em] text-red-300">
                              Championship Glow
                            </p>
                          )}
                        </button>
                        <div className="text-right">
                          <p className="text-[10px] font-black uppercase tracking-[0.3em] text-white/50">Kills</p>
                          <p className="mt-1 font-mono text-xl font-black text-white">{entry.totalKills}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-[10px] font-black uppercase tracking-[0.3em] text-white/50">WWCD</p>
                          <p className="mt-1 font-mono text-xl font-black text-white">{entry.totalWWCDs}</p>
                        </div>
                        <div className="col-span-4 mt-2 flex items-center justify-between border-t border-white/10 pt-3 sm:col-span-1 sm:mt-0 sm:border-0 sm:pt-0">
                          <p className="text-[10px] font-black uppercase tracking-[0.3em] text-white/50 sm:hidden">Total</p>
                          <p className="font-mono text-3xl font-black text-red-400 sm:col-start-5 sm:text-right">
                            {entry.totalPoints}
                          </p>
                        </div>
                      </motion.div>
                    </Reorder.Item>
                  );
                })}
              </Reorder.Group>
            </section>
          )}
        </div>

        <AnalyticsModal
          open={Boolean(selectedTeam && selectedStanding)}
          team={selectedTeam}
          standing={selectedStanding}
          records={data.records}
          onClose={() => setSelectedTeamId('')}
        />

        <div className="fixed inset-x-0 bottom-0 z-20 border-t border-red-500/50 bg-black/90 py-3">
          <motion.div
            initial={{ x: 0 }}
            animate={{ x: ['0%', '-50%'] }}
            transition={{ duration: 14, ease: 'linear', repeat: Infinity }}
            className="flex w-max whitespace-nowrap text-[11px] font-black uppercase tracking-[0.3em] text-red-300"
          >
            {Array.from({ length: 10 }).map((_, index) => (
              <span key={index} className="px-8 [text-shadow:0_0_12px_rgba(239,68,68,0.45)]">
                ODDSOCEAN · ODDSOCEAN · ODDSOCEAN · ODDSOCEAN
              </span>
            ))}
          </motion.div>
        </div>
      </LeaderboardErrorBoundary>
    </main>
  );
}