import { MatchRecord, TournamentStanding } from '@/types/schema';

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

function getPlacementPoints(rank: number): number {
  return BGMI_PLACEMENT_POINTS[rank] ?? 0;
}

export function calculateTournamentPoints(results: MatchRecord[]): TournamentStanding[] {
  const byTeam = new Map<string, TournamentStanding>();

  for (const result of results) {
    const current = byTeam.get(result.team_id) ?? {
      team_id: result.team_id,
      totalPoints: 0,
      totalKills: 0,
      totalWWCDs: 0,
      matchesPlayed: 0,
      averageRank: 0,
      lastFiveRanks: [],
    };

    current.totalKills += result.kills;
    current.totalPoints += getPlacementPoints(result.rank) + result.kills;
    current.totalWWCDs += result.rank === 1 ? 1 : 0;
    current.matchesPlayed += 1;
    current.lastFiveRanks.push(result.rank);

    byTeam.set(result.team_id, current);
  }

  for (const standing of byTeam.values()) {
    const teamMatches = results
      .filter((result) => result.team_id === standing.team_id)
      .sort((a, b) => a.match_number - b.match_number);

    const totalRank = teamMatches.reduce((sum, result) => sum + result.rank, 0);
    standing.averageRank = teamMatches.length > 0 ? totalRank / teamMatches.length : 0;
    standing.lastFiveRanks = teamMatches.slice(-5).map((result) => result.rank);
  }

  return [...byTeam.values()].sort((a, b) => {
    if (b.totalPoints !== a.totalPoints) {
      return b.totalPoints - a.totalPoints;
    }

    if (b.totalKills !== a.totalKills) {
      return b.totalKills - a.totalKills;
    }

    return b.totalWWCDs - a.totalWWCDs;
  });
}
