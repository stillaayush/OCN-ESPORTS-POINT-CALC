'use client';

import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { calculateTournamentPoints } from '@/lib/tournament';
import TerminalSkeleton from '@/components/TerminalSkeleton';
import { MatchRecord, MatchPlayerKill, Team } from '@/types/schema';

interface StandingsResponse {
  teams: Team[];
  records: MatchRecord[];
  standings: ReturnType<typeof calculateTournamentPoints>;
}

interface TeamDraft {
  team_id: string;
  rank: string;
  playerKills: Record<string, string>;
}

const EMPTY_TEAMS: Team[] = [];
const EMPTY_RECORDS: MatchRecord[] = [];

const BGMI_PLACEMENT_POINTS: Record<number, number> = {
  1: 15,
  2: 12,
  3: 10,
  4: 8,
  5: 6,
  6: 4,
  7: 2,
  8: 1,
};

function getProjectedPoints(rank: number, kills: number) {
  return (BGMI_PLACEMENT_POINTS[rank] ?? 0) + kills;
}

async function fetchSession() {
  const response = await fetch('/api/admin/session', { cache: 'no-store' });
  const body = (await response.json()) as {
    authenticated?: boolean;
    email?: string;
    role?: string;
  };

  return {
    authenticated: Boolean(body.authenticated),
    email: body.email ?? '',
    role: body.role ?? 'viewer',
  };
}

async function fetchStandingsData() {
  const response = await fetch('/api/standings', { cache: 'no-store' });
  const body = (await response.json()) as StandingsResponse & { error?: string };

  if (!response.ok) {
    throw new Error(body.error ?? 'Unable to load standings');
  }

  return body;
}

export default function AdminPage() {
  const [matchNumber, setMatchNumber] = useState('1');
  const [draft, setDraft] = useState<TeamDraft[]>([]);
  const [submitError, setSubmitError] = useState('');
  const queryClient = useQueryClient();

  const sessionQuery = useQuery({
    queryKey: ['admin-session'],
    queryFn: fetchSession,
  });

  const authenticated = sessionQuery.data?.authenticated ?? false;

  const standingsQuery = useQuery({
    queryKey: ['standings'],
    queryFn: fetchStandingsData,
    enabled: authenticated,
  });

  const teams = standingsQuery.data?.teams ?? EMPTY_TEAMS;
  const records = standingsQuery.data?.records ?? EMPTY_RECORDS;

  const initializeDraftRows = (nextTeams: Team[], previous?: TeamDraft[]) =>
    nextTeams.map((team) => {
      const previousRow = previous?.find((entry) => entry.team_id === team.id);

      if (previousRow) {
        return previousRow;
      }

      return {
        team_id: team.id,
        rank: '',
        playerKills: Object.fromEntries((team.players ?? []).map((player) => [player.name, '0'])),
      };
    });

  const effectiveDraft = useMemo(() => initializeDraftRows(teams, draft), [draft, teams]);

  const previewStandings = useMemo(() => {
    const match = parseInt(matchNumber, 10);

    if (Number.isNaN(match) || match <= 0) {
      return [];
    }

    const previewRows = effectiveDraft
      .map((entry) => {
        const playerKills = Object.entries(entry.playerKills).map(([player_name, kills]) => ({
          player_name,
          kills: parseInt(kills, 10),
        }));

        const kills = playerKills.reduce(
          (sum, player) => sum + (Number.isNaN(player.kills) ? 0 : player.kills),
          0
        );

        return {
        team_id: entry.team_id,
        kills,
        rank: parseInt(entry.rank, 10),
        player_kills: playerKills,
      };
      })
      .filter((entry) => !Number.isNaN(entry.kills) && !Number.isNaN(entry.rank))
      .map((entry, index) => ({
        id: `preview-${index}`,
        team_id: entry.team_id,
        kills: entry.kills,
        rank: entry.rank,
        match_number: match,
        player_kills: entry.player_kills,
      }));

    return calculateTournamentPoints([...records, ...previewRows]);
  }, [effectiveDraft, matchNumber, records]);

  const duplicateRanks = useMemo(() => {
    const ranks = effectiveDraft
      .map((entry) => parseInt(entry.rank, 10))
      .filter((rank) => !Number.isNaN(rank));

    const seen = new Set<number>();
    const duplicates = new Set<number>();

    for (const rank of ranks) {
      if (seen.has(rank)) {
        duplicates.add(rank);
      }
      seen.add(rank);
    }

    return duplicates;
  }, [effectiveDraft]);

  const handleUpdateDraft = (teamId: string, key: 'rank', value: string) => {
    setDraft((current) =>
      initializeDraftRows(teams, current).map((entry) =>
        entry.team_id === teamId ? { ...entry, [key]: value } : entry
      )
    );
  };

  const handleUpdatePlayerKills = (teamId: string, playerName: string, value: string) => {
    setDraft((current) =>
      initializeDraftRows(teams, current).map((entry) => {
        if (entry.team_id !== teamId) {
          return entry;
        }

        return {
          ...entry,
          playerKills: {
            ...entry.playerKills,
            [playerName]: value,
          },
        };
      })
    );
  };

  const submitMutation = useMutation({
    mutationFn: async (entries: { team_id: string; kills: number; rank: number; player_kills: MatchPlayerKill[] }[]) => {
      const response = await fetch('/api/admin/submit-match', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          matchNumber: parseInt(matchNumber, 10),
          entries,
        }),
      });

      const body = (await response.json()) as { error?: string };

      if (!response.ok) {
        throw new Error(body.error ?? 'Failed to submit match');
      }
    },
    onMutate: async (entries) => {
      await queryClient.cancelQueries({ queryKey: ['standings'] });
      const previous = queryClient.getQueryData<StandingsResponse>(['standings']);

      if (previous) {
        const optimisticRecords: MatchRecord[] = entries.map((entry, index) => ({
          id: `optimistic-${Date.now()}-${index}`,
          team_id: entry.team_id,
          kills: entry.kills,
          rank: entry.rank,
          match_number: parseInt(matchNumber, 10),
          player_kills: entry.player_kills,
        }));

        queryClient.setQueryData<StandingsResponse>(['standings'], {
          ...previous,
          records: [...previous.records, ...optimisticRecords],
          standings: calculateTournamentPoints([...previous.records, ...optimisticRecords]),
        });
      }

      return { previous };
    },
    onError: (error, _entries, context) => {
      if (context?.previous) {
        queryClient.setQueryData(['standings'], context.previous);
      }

      setSubmitError(error instanceof Error ? error.message : 'Unable to submit match');
    },
    onSuccess: () => {
      setDraft((current) =>
        initializeDraftRows(teams, current).map((entry) => ({
          ...entry,
          rank: '',
          playerKills: Object.fromEntries(
            Object.keys(entry.playerKills).map((name) => [name, '0'])
          ),
        }))
      );
      void queryClient.invalidateQueries({ queryKey: ['standings'] });
    },
  });

  const handleSubmit = async () => {
    setSubmitError('');

    const parsedMatchNumber = parseInt(matchNumber, 10);

    if (Number.isNaN(parsedMatchNumber) || parsedMatchNumber <= 0) {
      setSubmitError('Match number must be 1 or greater.');
      return;
    }

    if (duplicateRanks.size > 0) {
      setSubmitError('Duplicate rank detected. Each rank can be used once.');
      return;
    }

    const entries = effectiveDraft.map((entry) => {
      const player_kills = Object.entries(entry.playerKills).map(([player_name, kills]) => ({
        player_name,
        kills: parseInt(kills, 10),
      }));

      return {
        team_id: entry.team_id,
        kills: player_kills.reduce(
          (sum, player) => sum + (Number.isNaN(player.kills) ? 0 : player.kills),
          0
        ),
        rank: parseInt(entry.rank, 10),
        player_kills,
      };
    });

    const invalid = entries.find(
      (entry) =>
        Number.isNaN(entry.kills) ||
        Number.isNaN(entry.rank) ||
        entry.kills < 0 ||
        entry.rank < 1 ||
        entry.rank > 16 ||
        entry.player_kills.some((player) => Number.isNaN(player.kills) || player.kills < 0)
    );

    if (invalid) {
      setSubmitError('Every team row must include valid player kills and rank (1-16).');
      return;
    }

    await submitMutation.mutateAsync(entries);
  };

  if (sessionQuery.isLoading) {
    return (
      <main className="min-h-screen px-4 py-8 lg:px-10">
        <div className="mx-auto max-w-5xl">
          <TerminalSkeleton rows={12} />
        </div>
      </main>
    );
  }

  if (!authenticated) {
    return (
      <main className="flex min-h-screen items-center justify-center px-4">
        <div className="w-full max-w-md rounded-xl border border-red-900/70 bg-black/70 p-6 text-center">
          <h1 className="text-2xl font-black uppercase tracking-[0.2em] text-red-400">Access Restricted</h1>
          <p className="mt-2 text-sm text-zinc-300">Sign in at /login with an authorized admin account.</p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen px-4 py-8 lg:px-10">
      <div className="mx-auto grid max-w-7xl gap-6 xl:grid-cols-[1.2fr_1fr]">
        <section className="rounded-xl border border-red-900/70 bg-black/70 p-5">
          <h1 className="text-3xl font-black uppercase tracking-[0.18em] text-red-400">Admin Control Room</h1>
          <p className="mt-2 text-sm text-zinc-400">Bulk entry for official match score publishing.</p>
          <p className="mt-2 text-xs uppercase tracking-[0.16em] text-zinc-500">
            Operator: {sessionQuery.data?.email || 'AUTHORIZED USER'} ({sessionQuery.data?.role || 'admin'})
          </p>

          <div className="mt-4 flex flex-wrap items-end gap-3">
            <label className="text-xs font-black uppercase tracking-[0.2em] text-red-300">
              Match Number
              <select
                value={matchNumber}
                onChange={(event) => setMatchNumber(event.target.value)}
                className="mt-2 block w-40 rounded-lg border border-red-800 bg-black px-3 py-2 text-sm text-zinc-100"
              >
                {Array.from({ length: 24 }, (_, index) => index + 1).map((num) => (
                  <option key={num} value={num}>
                    Match {num}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {duplicateRanks.size > 0 && (
            <p className="mt-4 rounded-md border border-red-700 bg-red-950/40 px-3 py-2 text-sm text-red-300">
              Duplicate rank found. Teams sharing a rank are highlighted in red.
            </p>
          )}

          {submitError && (
            <p className="mt-4 rounded-md border border-red-700 bg-red-950/40 px-3 py-2 text-sm text-red-300">
              {submitError}
            </p>
          )}

          {standingsQuery.isLoading && <TerminalSkeleton rows={8} />}

          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-160 border-collapse">
              <thead>
                <tr className="border-b border-red-800 text-left text-xs font-black uppercase tracking-[0.16em] text-red-300">
                  <th className="px-3 py-2">Team</th>
                  <th className="px-3 py-2">Player Kills</th>
                  <th className="px-3 py-2 text-right">Team Kills</th>
                  <th className="px-3 py-2">Rank</th>
                  <th className="px-3 py-2 text-right">Projected Points</th>
                </tr>
              </thead>
              <tbody>
                {teams.map((team) => {
                  const row = effectiveDraft.find((entry) => entry.team_id === team.id);
                  const teamKills = Object.values(row?.playerKills ?? {}).reduce((sum, kills) => {
                    const parsed = parseInt(kills, 10);
                    return sum + (Number.isNaN(parsed) ? 0 : parsed);
                  }, 0);
                  const rankValue = parseInt(row?.rank ?? '', 10);
                  const hasDuplicate = !Number.isNaN(rankValue) && duplicateRanks.has(rankValue);
                  const projectedPoints =
                    Number.isNaN(rankValue)
                      ? '-'
                      : getProjectedPoints(rankValue, teamKills);

                  return (
                    <tr
                      key={team.id}
                      className={`border-b ${
                        hasDuplicate
                          ? 'border-red-500 bg-red-950/40'
                          : 'border-zinc-900'
                      }`}
                    >
                      <td className="px-3 py-2 font-bold uppercase tracking-wide text-zinc-100">{team.name}</td>
                      <td className="px-3 py-2">
                        <div className="grid gap-2 sm:grid-cols-2">
                          {(team.players ?? []).map((player) => (
                            <label key={player.name} className="rounded border border-zinc-800 bg-black/70 p-2">
                              <p className="truncate text-[11px] font-bold uppercase tracking-wide text-zinc-300">{player.name}</p>
                              <input
                                type="number"
                                min="0"
                                value={row?.playerKills[player.name] ?? '0'}
                                onChange={(event) => handleUpdatePlayerKills(team.id, player.name, event.target.value)}
                                className="mt-1 w-full rounded border border-zinc-700 bg-black px-2 py-1 text-sm text-zinc-100"
                              />
                            </label>
                          ))}
                        </div>
                      </td>
                      <td className="px-3 py-2 text-right font-mono font-black text-zinc-100">{teamKills}</td>
                      <td className="px-3 py-2">
                        <select
                          value={row?.rank ?? ''}
                          onChange={(event) => handleUpdateDraft(team.id, 'rank', event.target.value)}
                          className={`w-24 rounded-md border bg-black px-2 py-1 text-zinc-100 ${
                            hasDuplicate ? 'border-red-500' : 'border-zinc-700'
                          }`}
                        >
                          <option value="">Rank</option>
                          {Array.from({ length: 16 }, (_, index) => index + 1).map((rankValue) => (
                            <option key={rankValue} value={rankValue}>
                              {rankValue}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-3 py-2 text-right font-mono font-black text-red-200">{projectedPoints}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <button
            type="button"
            onClick={() => void handleSubmit()}
            disabled={submitMutation.isPending || duplicateRanks.size > 0}
            className="mt-6 rounded-lg bg-red-600 px-6 py-3 text-sm font-black uppercase tracking-[0.18em] text-black hover:bg-red-500 disabled:opacity-60"
          >
            {submitMutation.isPending ? 'Publishing...' : 'Submit Match'}
          </button>
        </section>

        <section className="rounded-xl border border-red-900/70 bg-black/70 p-5">
          <h2 className="text-xl font-black uppercase tracking-[0.16em] text-red-300">Live Preview</h2>
          <p className="mt-2 text-sm text-zinc-400">Standings simulation before pushing to broadcast.</p>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-105 border-collapse">
              <thead>
                <tr className="border-b border-red-800 text-left text-[11px] font-black uppercase tracking-[0.16em] text-red-300">
                  <th className="px-2 py-2">#</th>
                  <th className="px-2 py-2">Team</th>
                  <th className="px-2 py-2 text-right">Kills</th>
                  <th className="px-2 py-2 text-right">WWCD</th>
                  <th className="px-2 py-2 text-right">Pts</th>
                </tr>
              </thead>
              <tbody>
                {previewStandings.map((standing, index) => {
                  const team = teams.find((entry) => entry.id === standing.team_id);
                  return (
                    <tr key={standing.team_id} className="border-b border-zinc-900">
                      <td className="px-2 py-2 font-mono text-red-300">{index + 1}</td>
                      <td className="px-2 py-2 font-semibold uppercase tracking-wide text-zinc-100">{team?.name ?? standing.team_id}</td>
                      <td className="px-2 py-2 text-right font-mono text-zinc-200">{standing.totalKills}</td>
                      <td className="px-2 py-2 text-right font-mono text-zinc-200">{standing.totalWWCDs}</td>
                      <td className="px-2 py-2 text-right font-mono font-black text-red-300">{standing.totalPoints}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </main>
  );
}
