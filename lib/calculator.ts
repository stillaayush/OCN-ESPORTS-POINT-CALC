import { CodmConfig, GameType, MatchResult, Player, PlayerInput, Team, TeamTrend } from '@/types';
import { getGameConfig, getPlacementPoints, getValorantResultPoints } from '@/lib/games';

export function toTeamId(game: GameType, teamName: string): string {
  return `${game}-${teamName.toLowerCase().trim().replace(/\s+/g, '-')}`;
}

function getTotalPoints(team: Team, game: GameType, codmConfig?: CodmConfig): number {
  const config = getGameConfig(game, codmConfig);

  if (config.scoreType === 'result-points') {
    return team.placementPoints;
  }

  return team.placementPoints + team.killPoints;
}

function getResultKillPoints(kills: number, game: GameType, codmConfig?: CodmConfig): number {
  const config = getGameConfig(game, codmConfig);

  if (config.scoreType === 'result-points') {
    return 0;
  }

  return kills * config.killPoint;
}

function normalizePlayers(result: MatchResult): Player[] {
  if (!result.players || result.players.length === 0) {
    return [
      {
        name: 'UNASSIGNED',
        kills: Math.max(0, result.kills),
        deathLog: [],
      },
    ];
  }

  return result.players.map((player: PlayerInput) => ({
    name: player.name.trim(),
    kills: Math.max(0, player.kills),
    deathLog: (player.deathLog ?? []).map((opponent) => ({ opponent: opponent.trim() })),
  }));
}

function mergePlayers(currentPlayers: Player[], incomingPlayers: Player[]): Player[] {
  const map = new Map<string, Player>();

  for (const player of currentPlayers) {
    map.set(player.name.toLowerCase(), {
      ...player,
      deathLog: [...player.deathLog],
    });
  }

  for (const incoming of incomingPlayers) {
    const key = incoming.name.toLowerCase();
    const existing = map.get(key);

    if (!existing) {
      map.set(key, {
        ...incoming,
        deathLog: [...incoming.deathLog],
      });
      continue;
    }

    existing.kills += incoming.kills;
    existing.deathLog = [...existing.deathLog, ...incoming.deathLog];
  }

  return [...map.values()].sort((a, b) => b.kills - a.kills);
}

function compareTeams(a: Team, b: Team): number {
  if (b.totalPoints !== a.totalPoints) {
    return b.totalPoints - a.totalPoints;
  }

  if (b.kills !== a.kills) {
    return b.kills - a.kills;
  }

  return a.bestPlacement - b.bestPlacement;
}

export function rerankTeams(nextTeams: Team[], previousTeams: Team[]): Team[] {
  const previousRanks = new Map<string, number>(previousTeams.map((team) => [team.id, team.rank]));
  const sortedTeams = [...nextTeams].sort(compareTeams);

  return sortedTeams.map((team, index) => {
    const rank = index + 1;
    return {
      ...team,
      rank,
      trend: getTrend(previousRanks.get(team.id), rank),
    };
  });
}

function getTrend(previousRank: number | undefined, nextRank: number): TeamTrend {
  if (previousRank === undefined) {
    return 'new';
  }

  if (nextRank < previousRank) {
    return 'up';
  }

  if (nextRank > previousRank) {
    return 'down';
  }

  return 'same';
}

function createTeam(game: GameType, result: MatchResult): Team {
  return {
    id: toTeamId(game, result.teamName),
    name: result.teamName.trim(),
    kills: 0,
    players: [],
    killPoints: 0,
    placementPoints: 0,
    totalPoints: 0,
    matches: 0,
    bestPlacement: Number.MAX_SAFE_INTEGER,
    rank: 0,
    trend: 'new',
    logoUrl: result.logoUrl,
    abbreviation: result.abbreviation,
  };
}

export function recalculateStandings(
  previousTeams: Team[],
  game: GameType,
  results: MatchResult[],
  codmConfig?: CodmConfig
): Team[] {
  const previousRanks = new Map<string, number>();
  const teamMap = new Map<string, Team>();

  for (const team of previousTeams) {
    previousRanks.set(team.id, team.rank);
    teamMap.set(team.id, { ...team });
  }

  for (const result of results) {
    const id = toTeamId(game, result.teamName);
    const existing = teamMap.get(id) ?? createTeam(game, result);
    const matchPlayers = normalizePlayers(result);
    const matchKills = matchPlayers.reduce((sum, player) => sum + player.kills, 0);
    const multiplier = result.killMultiplier ?? 1;

    existing.players = mergePlayers(existing.players, matchPlayers);
    existing.kills = existing.players.reduce((sum, player) => sum + player.kills, 0);
    existing.killPoints += getResultKillPoints(matchKills * multiplier, game, codmConfig);
    existing.matches += 1;
    existing.bestPlacement = Math.min(existing.bestPlacement, result.placement);

    if (game === 'Valorant') {
      existing.placementPoints += getValorantResultPoints(result.kills);
    } else {
      existing.placementPoints += getPlacementPoints(game, result.placement, codmConfig);
    }

    existing.totalPoints = getTotalPoints(existing, game, codmConfig);
    teamMap.set(id, existing);
  }

  return rerankTeams([...teamMap.values()], previousTeams);
}

export function buildStandingsFromResults(
  game: GameType,
  results: MatchResult[],
  codmConfig?: CodmConfig,
  previousTeams: Team[] = []
): Team[] {
  const teamMap = new Map<string, Team>();

  for (const result of results) {
    const id = toTeamId(game, result.teamName);
    const existing = teamMap.get(id) ?? createTeam(game, result);
    const matchPlayers = normalizePlayers(result);
    const matchKills = matchPlayers.reduce((sum, player) => sum + player.kills, 0);
    const multiplier = result.killMultiplier ?? 1;

    existing.players = mergePlayers(existing.players, matchPlayers);
    existing.kills = existing.players.reduce((sum, player) => sum + player.kills, 0);
    existing.killPoints += getResultKillPoints(matchKills * multiplier, game, codmConfig);
    existing.matches += 1;
    existing.bestPlacement = Math.min(existing.bestPlacement, result.placement);

    if (game === 'Valorant') {
      existing.placementPoints += getValorantResultPoints(result.kills);
    } else {
      existing.placementPoints += getPlacementPoints(game, result.placement, codmConfig);
    }

    existing.totalPoints = getTotalPoints(existing, game, codmConfig);
    teamMap.set(id, existing);
  }

  return rerankTeams([...teamMap.values()], previousTeams);
}
