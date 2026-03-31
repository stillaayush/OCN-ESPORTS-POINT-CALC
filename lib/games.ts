import { CodmConfig, GameConfig, GameType } from '@/types';

export const GAME_CONFIGS: Record<GameType, GameConfig> = {
  BGMI: {
    id: 'BGMI',
    name: 'BGMI',
    scoreType: 'placement-kills',
    killPoint: 1,
    placementMap: {
      1: 15,
      2: 12,
      3: 10,
      4: 8,
      5: 6,
      6: 4,
      7: 2,
      8: 1,
    },
  },
  Valorant: {
    id: 'Valorant',
    name: 'Valorant',
    scoreType: 'result-points',
    killPoint: 0,
    resultPoints: {
      win: 3,
      draw: 1,
      loss: 0,
    },
  },
  'Free Fire': {
    id: 'Free Fire',
    name: 'Free Fire',
    scoreType: 'placement-kills',
    killPoint: 1,
    placementMap: {
      1: 12,
      2: 9,
      3: 8,
      4: 7,
      5: 6,
      6: 5,
      7: 4,
      8: 3,
      9: 2,
      10: 1,
    },
  },
  CODM: {
    id: 'CODM',
    name: 'CODM',
    scoreType: 'placement-kills',
    killPoint: 1,
    placementMap: {
      1: 15,
      2: 12,
      3: 10,
      4: 8,
      5: 6,
      6: 4,
      7: 2,
      8: 1,
    },
  },
};

export const OCN_DEFAULT_CODM_CONFIG: CodmConfig = {
  killPoint: 1,
  placementMap: {
    1: 15,
    2: 12,
    3: 10,
    4: 8,
    5: 6,
    6: 4,
    7: 2,
    8: 1,
  },
};

export const DEFAULT_CODM_CONFIG = OCN_DEFAULT_CODM_CONFIG;

export function getGameConfig(game: GameType, codmConfig?: CodmConfig): GameConfig {
  if (game !== 'CODM' || !codmConfig) {
    return GAME_CONFIGS[game];
  }

  return {
    ...GAME_CONFIGS.CODM,
    killPoint: codmConfig.killPoint,
    placementMap: codmConfig.placementMap,
  };
}

export function getPlacementPoints(game: GameType, placement: number, codmConfig?: CodmConfig): number {
  const config = getGameConfig(game, codmConfig);
  return config.placementMap?.[placement] ?? 0;
}

export function getValorantResultPoints(kills: number): number {
  if (kills >= 2) {
    return GAME_CONFIGS.Valorant.resultPoints?.win ?? 3;
  }

  if (kills === 1) {
    return GAME_CONFIGS.Valorant.resultPoints?.draw ?? 1;
  }

  return GAME_CONFIGS.Valorant.resultPoints?.loss ?? 0;
}
