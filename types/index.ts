export type GameType = 'BGMI' | 'Valorant' | 'Free Fire' | 'CODM';

export type TeamTrend = 'up' | 'down' | 'same' | 'new';

export interface PlayerKillLogItem {
  opponent: string;
}

export interface Player {
  name: string;
  kills: number;
  deathLog: PlayerKillLogItem[];
}

export interface PlayerInput {
  name: string;
  kills: number;
  deathLog: string[];
}

export interface Team {
  id: string;
  name: string;
  kills: number;
  players: Player[];
  killPoints: number;
  placementPoints: number;
  totalPoints: number;
  matches: number;
  bestPlacement: number;
  rank: number;
  trend: TeamTrend;
  logoUrl?: string;
  abbreviation?: string;
}

export interface GameConfig {
  id: GameType;
  name: string;
  scoreType: 'placement-kills' | 'result-points';
  killPoint: number;
  placementMap?: Record<number, number>;
  resultPoints?: {
    win: number;
    draw: number;
    loss: number;
  };
}

export interface CodmConfig {
  killPoint: number;
  placementMap: Record<number, number>;
}

export interface AddResultInput {
  teamName: string;
  kills: number;
  players?: PlayerInput[];
  placement: number;
  killMultiplier?: number;
  logoUrl?: string;
  abbreviation?: string;
}

export interface MatchResult {
  teamName: string;
  kills: number;
  players?: PlayerInput[];
  placement: number;
  killMultiplier?: number;
  logoUrl?: string;
  abbreviation?: string;
}
