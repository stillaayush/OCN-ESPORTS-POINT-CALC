export interface TeamPlayer {
  id?: string;
  name: string;
  kills: number;
  damage?: number;
}

export interface Team {
  id: string;
  name: string;
  logo_url: string | null;
  players: TeamPlayer[];
}

export interface MatchRecord {
  id: string;
  team_id: string;
  kills: number;
  rank: number;
  match_number: number;
  player_kills?: MatchPlayerKill[] | null;
}

export interface MatchPlayerKill {
  player_name: string;
  kills: number;
}

export interface TournamentStanding {
  team_id: string;
  totalPoints: number;
  totalKills: number;
  totalWWCDs: number;
  matchesPlayed: number;
  averageRank: number;
  lastFiveRanks: number[];
}

export type SupabaseDatabase = {
  public: {
    Tables: {
      teams: {
        Row: Team;
        Insert: Omit<Team, 'id'> & { id?: string };
        Update: Partial<Team>;
        Relationships: [];
      };
      match_results: {
        Row: MatchRecord;
        Insert: Omit<MatchRecord, 'id'> & { id?: string };
        Update: Partial<MatchRecord>;
        Relationships: [];
      };
    };
    Views: {
      standings_view: {
        Row: {
          team_id: string;
          team_name: string;
          logo_url: string | null;
          total_kills: number;
          total_placement_points: number;
          total_points: number;
          rank_position: number;
        };
        Insert: never;
        Update: never;
        Relationships: [];
      };
    };
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};

export type Database = SupabaseDatabase;
