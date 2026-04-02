'use client';

import { useEffect, useMemo, useState } from 'react';
import { Activity, Settings2, Swords, Trophy } from 'lucide-react';
import ExportButton from '@/components/ExportButton';
import PrintActions from '@/components/PrintActions';
import ResultForm from '@/components/ResultForm';
import StandingsTable from '@/components/StandingsTable';
import ToastStack, { ToastItem } from '@/components/ToastStack';
import { AddResultInput, CodmConfig, GameType, MatchResult, Team } from '@/types';
import { buildStandingsFromResults, toTeamId } from '@/lib/calculator';
import { OCN_DEFAULT_CODM_CONFIG } from '@/lib/games';

const STORAGE_KEY = 'ocn-esp-calc-v2';

const EMPTY_TEAMS: Record<GameType, Team[]> = {
  BGMI: [],
  Valorant: [],
  'Free Fire': [],
  CODM: [],
};

const EMPTY_RESULTS: Record<GameType, MatchResult[]> = {
  BGMI: [],
  Valorant: [],
  'Free Fire': [],
  CODM: [],
};

function formatPlacementMap(map: Record<number, number>): string {
  return Object.entries(map)
    .sort((a, b) => Number(a[0]) - Number(b[0]))
    .map(([placement, points]) => `${placement}:${points}`)
    .join(', ');
}

function parsePlacementMap(input: string): Record<number, number> | null {
  const pairs = input
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean);

  if (pairs.length === 0) {
    return null;
  }

  const map: Record<number, number> = {};

  for (const pair of pairs) {
    const [placementRaw, pointsRaw] = pair.split(':').map((part) => part.trim());
    const placement = parseInt(placementRaw, 10);
    const points = parseInt(pointsRaw, 10);

    if (Number.isNaN(placement) || Number.isNaN(points) || placement <= 0 || points < 0) {
      return null;
    }

    map[placement] = points;
  }

  return map;
}

export default function Home() {
  const [currentGame, setCurrentGame] = useState<GameType>('BGMI');
  const [tournamentName, setTournamentName] = useState<string>('OCN CHAMPIONSHIP');
  const [teamsByGame, setTeamsByGame] = useState<Record<GameType, Team[]>>(EMPTY_TEAMS);
  const [resultsByGame, setResultsByGame] = useState<Record<GameType, MatchResult[]>>(EMPTY_RESULTS);
  const [codmConfig, setCodmConfig] = useState<CodmConfig>(OCN_DEFAULT_CODM_CONFIG);
  const [codmKillPointInput, setCodmKillPointInput] = useState<string>(
    String(OCN_DEFAULT_CODM_CONFIG.killPoint)
  );
  const [codmPlacementInput, setCodmPlacementInput] = useState<string>(
    formatPlacementMap(OCN_DEFAULT_CODM_CONFIG.placementMap)
  );
  const [isPrintPreview, setIsPrintPreview] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [hydrated, setHydrated] = useState(false);

  const activeTeams = teamsByGame[currentGame];
  const standingsTableId = `standings-${currentGame.toLowerCase().replace(/\s+/g, '-')}`;

  const totalKills = useMemo(
    () => activeTeams.reduce((sum, team) => sum + team.kills, 0),
    [activeTeams]
  );

  const pushToast = (kind: ToastItem['kind'], message: string) => {
    const id = `${Date.now()}-${Math.random()}`;
    const toast: ToastItem = { id, kind, message };

    setToasts((prev) => [...prev, toast]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 2600);
  };

  useEffect(() => {
    const saved = window.localStorage.getItem(STORAGE_KEY);

    if (!saved) {
      setHydrated(true);
      return;
    }

    try {
      const parsed = JSON.parse(saved) as {
        currentGame?: GameType;
        tournamentName?: string;
        resultsByGame?: Record<GameType, MatchResult[]>;
        codmConfig?: CodmConfig;
      };

      const nextResults = {
        ...EMPTY_RESULTS,
        ...(parsed.resultsByGame ?? {}),
      };

      const nextCodm = parsed.codmConfig ?? OCN_DEFAULT_CODM_CONFIG;
      const loadedGame = parsed.currentGame ?? 'BGMI';
      const loadedTournamentName = parsed.tournamentName?.trim() || 'OCN CHAMPIONSHIP';

      setCurrentGame(loadedGame);
      setTournamentName(loadedTournamentName);
      setResultsByGame(nextResults);
      setCodmConfig(nextCodm);
      setCodmKillPointInput(String(nextCodm.killPoint));
      setCodmPlacementInput(formatPlacementMap(nextCodm.placementMap));
      setTeamsByGame({
        BGMI: buildStandingsFromResults('BGMI', nextResults.BGMI, nextCodm),
        Valorant: buildStandingsFromResults('Valorant', nextResults.Valorant, nextCodm),
        'Free Fire': buildStandingsFromResults('Free Fire', nextResults['Free Fire'], nextCodm),
        CODM: buildStandingsFromResults('CODM', nextResults.CODM, nextCodm),
      });
    } catch {
      window.localStorage.removeItem(STORAGE_KEY);
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) {
      return;
    }

    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        currentGame,
        tournamentName,
        resultsByGame,
        codmConfig,
      })
    );
  }, [codmConfig, currentGame, hydrated, resultsByGame, tournamentName]);

  const handleAddResults = (results: AddResultInput[]) => {
    const normalized = results.map((result) => ({
      teamName: result.teamName.trim(),
      kills: result.kills,
      placement: result.placement,
      killMultiplier: result.killMultiplier,
      logoUrl: result.logoUrl,
      abbreviation: result.abbreviation,
    }));

    setResultsByGame((prev) => {
      const nextGameResults = [...prev[currentGame], ...normalized];
      const next = {
        ...prev,
        [currentGame]: nextGameResults,
      };

      setTeamsByGame((prevTeams) => ({
        ...prevTeams,
        [currentGame]: buildStandingsFromResults(
          currentGame,
          nextGameResults,
          codmConfig,
          prevTeams[currentGame]
        ),
      }));

      return next;
    });

    pushToast('success',
      results.length > 1 ? `Added ${results.length} match results` : 'Result added successfully');
  };

  const handleDeleteTeam = (teamId: string) => {
    const team = activeTeams.find((entry) => entry.id === teamId);

    if (!team) {
      return;
    }

    setResultsByGame((prev) => {
      const filtered = prev[currentGame].filter(
        (result) => toTeamId(currentGame, result.teamName) !== teamId
      );

      const next = {
        ...prev,
        [currentGame]: filtered,
      };

      setTeamsByGame((prevTeams) => ({
        ...prevTeams,
        [currentGame]: buildStandingsFromResults(currentGame, filtered, codmConfig, prevTeams[currentGame]),
      }));

      return next;
    });

    pushToast('delete', `Deleted ${team.name}`);
  };

  const handleApplyCodmConfig = () => {
    const killPoint = parseInt(codmKillPointInput, 10);
    const placementMap = parsePlacementMap(codmPlacementInput);

    if (Number.isNaN(killPoint) || killPoint < 0 || !placementMap) {
      pushToast('error', 'Invalid CODM config. Use format: 1:15, 2:12');
      return;
    }

    const nextConfig: CodmConfig = { killPoint, placementMap };
    setCodmConfig(nextConfig);
    setTeamsByGame((prev) => ({
      ...prev,
      CODM: buildStandingsFromResults('CODM', resultsByGame.CODM, nextConfig, prev.CODM),
    }));
    pushToast('success', 'CODM custom points applied');
  };

  return (
    <main className="min-h-screen px-4 py-8 sm:px-8 lg:px-12">
      <ToastStack toasts={toasts} />

      <div className="print-header relative mb-6 hidden overflow-hidden rounded-xl border border-black/20 bg-white p-4 print:block">
        <div className="absolute right-4 top-4 -rotate-12 border border-black/20 px-3 py-1 text-[10px] font-black uppercase tracking-[0.2em] text-black/50">
          Verified by OCN Engine
        </div>
        <div className="flex items-center justify-between gap-4">
          <div className="inline-flex items-center gap-3">
            <div className="print-brand-logo inline-flex h-10 w-10 items-center justify-center rounded border border-black text-sm font-black tracking-widest text-black">
              OCN
            </div>
            <div>
              <p className="text-[11px] font-black uppercase tracking-[0.28em] text-black">Official Tournament Standings</p>
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-black/75">{tournamentName || 'OCN CHAMPIONSHIP'}</p>
            </div>
          </div>
          <p className="text-right text-[10px] font-semibold uppercase tracking-[0.14em] text-black/75">
            {new Date().toLocaleString()}
          </p>
        </div>
      </div>

      <header className="print-hidden mx-auto mb-8 max-w-6xl rounded-2xl border border-red-900/70 bg-black/70 p-6 backdrop-blur-sm">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-4xl font-black italic uppercase tracking-[0.2em] text-[#ff0000] sm:text-5xl">
                OCN ESP CALC
              </h1>
              <span className="inline-flex rounded-full border border-red-500 bg-red-600/20 px-3 py-1 text-[10px] font-black uppercase tracking-[0.2em] text-red-200">
                Version 2.0
              </span>
            </div>
            <p className="mt-2 text-xs font-semibold uppercase tracking-[0.28em] text-red-300">
              SYSTEM_STATUS: ACTIVE // MULTI_GAME_ENGINE_READY
            </p>
            <input
              type="text"
              value={tournamentName}
              onChange={(e) => setTournamentName(e.target.value.toUpperCase())}
              placeholder="ENTER TOURNAMENT NAME"
              className="mt-3 w-full max-w-md rounded-lg border border-red-900 bg-black px-3 py-2 text-xs font-black uppercase tracking-[0.15em] text-red-100 placeholder:text-red-900 focus:border-red-500 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {(['BGMI', 'Valorant', 'Free Fire', 'CODM'] as GameType[]).map((game) => (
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

      <div className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-[360px_minmax(0,1fr)] print:block print:max-w-none">
        <aside className="print-hidden space-y-4">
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

          <div className="add-team-form print-hidden">
            <ResultForm
              onSubmit={(result) => handleAddResults([result])}
              onBulkSubmit={(results) => handleAddResults(results)}
            />
          </div>

          {currentGame === 'CODM' && (
            <div className="space-y-3 rounded-xl border border-red-900/70 bg-black/70 p-4">
              <p className="flex items-center gap-2 text-xs font-black uppercase tracking-[0.2em] text-red-400">
                <Settings2 className="h-4 w-4" />
                CODM Custom Points
              </p>

              <input
                type="number"
                min="0"
                value={codmKillPointInput}
                onChange={(e) => setCodmKillPointInput(e.target.value)}
                placeholder="Kill Point"
                className="w-full rounded-lg border border-red-900 bg-black px-4 py-3 font-mono font-bold text-red-100 placeholder:text-red-900 focus:border-red-500 focus:outline-none"
              />

              <textarea
                rows={4}
                value={codmPlacementInput}
                onChange={(e) => setCodmPlacementInput(e.target.value)}
                placeholder="1:15, 2:12, 3:10"
                className="w-full rounded-lg border border-red-900 bg-black px-4 py-3 font-mono text-xs text-red-100 placeholder:text-red-900 focus:border-red-500 focus:outline-none"
              />

              <button
                type="button"
                onClick={handleApplyCodmConfig}
                className="inline-flex w-full items-center justify-center rounded-lg border border-red-700 bg-black px-4 py-2 text-xs font-black uppercase tracking-[0.18em] text-red-300 transition hover:border-red-500 hover:text-red-100"
              >
                Apply CODM Config
              </button>
            </div>
          )}

          <PrintActions
            targetId={standingsTableId}
            fileName={`${tournamentName.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'ocn-esp-calc'}-${currentGame.toLowerCase().replace(/\s+/g, '-')}`}
            isPrintPreview={isPrintPreview}
            onTogglePrintPreview={() => setIsPrintPreview((prev) => !prev)}
            onPrintSuccess={() => pushToast('success', 'Print dialog opened')}
            onPrintError={() => pushToast('error', 'Unable to open print dialog')}
            onPdfSuccess={() => pushToast('export', 'PDF saved')}
            onPdfError={() => pushToast('error', 'PDF export failed')}
            onShareSuccess={() => pushToast('success', 'PDF shared')}
            onShareError={() =>
              pushToast('error', 'Share failed or unavailable. Use Save as PDF instead.')
            }
          />

          <ExportButton
            targetId={standingsTableId}
            fileName={`${tournamentName.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'ocn-esp-calc'}-${currentGame.toLowerCase().replace(/\s+/g, '-')}`}
            onSuccess={() => pushToast('export', 'PNG exported')}
            onError={() => pushToast('error', 'Export failed')}
          />
        </aside>

        <section className="print:w-full">
          <StandingsTable
            teams={activeTeams}
            onDeleteTeam={handleDeleteTeam}
            tableId={standingsTableId}
            isPrintPreview={isPrintPreview}
          />
        </section>
      </div>
    </main>
  );
}
