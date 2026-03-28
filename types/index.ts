export type GameType = 'BGMI' | 'Valorant' | 'Free Fire';

export interface Team {
  id: string;
  name: string;
  kills: number;
  placementPoints: number;
  totalPoints: number;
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

export interface AddResultInput {
  teamName: string;
  kills: number;
}
