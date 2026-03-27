export type GameType = 'BGMI' | 'Valorant' | 'Free Fire';

export interface GameConfig {
  id: GameType;
  name: string;
  maxTeams: number;
  placementPoints: {
    [placement: number]: number;
  };
  killPoints: number;
  maxKillsAwarded: number;
}

export interface Team {
  id: string;
  name: string;
  game: GameType;
  totalKills: number;
  totalPlacementPoints: number;
  totalPoints: number;
  matches: MatchEntry[];
}

export interface MatchEntry {
  id: string;
  teamId: string;
  teamName: string;
  game: GameType;
  placement: number;
  kills: number;
  matchNumber: number;
  timestamp: Date;
}

export interface StandingsData {
  game: GameType;
  teams: Team[];
}
