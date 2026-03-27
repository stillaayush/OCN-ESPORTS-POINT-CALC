import { GameConfig, GameType } from '@/types';

export const GAME_CONFIGS: Record<GameType, GameConfig> = {
  BGMI: {
    id: 'BGMI',
    name: 'BGMI (Battlegrounds Mobile India)',
    maxTeams: 32,
    placementPoints: {
      1: 15,
      2: 12,
      3: 10,
      4: 8,
      5: 6,
      6: 5,
      7: 4,
      8: 3,
      9: 2,
      10: 1,
    },
    killPoints: 1,
    maxKillsAwarded: 32,
  },
  Valorant: {
    id: 'Valorant',
    name: 'Valorant',
    maxTeams: 16,
    placementPoints: {
      1: 100,
      2: 75,
      3: 60,
      4: 50,
      5: 40,
      6: 30,
      7: 20,
      8: 10,
    },
    killPoints: 5,
    maxKillsAwarded: 200,
  },
  'Free Fire': {
    id: 'Free Fire',
    name: 'Free Fire',
    maxTeams: 50,
    placementPoints: {
      1: 10,
      2: 8,
      3: 6,
      4: 5,
      5: 4,
      6: 3,
      7: 2,
      8: 1,
    },
    killPoints: 2,
    maxKillsAwarded: 50,
  },
};

/**
 * Calculate points for a single match entry
 * @param placement Team placement position
 * @param kills Number of kills
 * @param game Game type
 * @returns Total points earned
 */
export function calculateMatchPoints(
  placement: number,
  kills: number,
  game: GameType
): number {
  const gameConfig = GAME_CONFIGS[game];
  const placementPts = gameConfig.placementPoints[placement] || 0;
  const killPts = Math.min(kills, gameConfig.maxKillsAwarded) * gameConfig.killPoints;

  return placementPts + killPts;
}

/**
 * Validate match data before processing
 */
export function validateMatchData(
  placement: number,
  kills: number,
  game: GameType
): { valid: boolean; error?: string } {
  const gameConfig = GAME_CONFIGS[game];

  if (placement < 1 || placement > gameConfig.maxTeams) {
    return {
      valid: false,
      error: `Placement must be between 1 and ${gameConfig.maxTeams}`,
    };
  }

  if (kills < 0) {
    return {
      valid: false,
      error: 'Kills cannot be negative',
    };
  }

  return { valid: true };
}
