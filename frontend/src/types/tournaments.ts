export type TournamentStatus = 'draft' | 'published' | 'finished';

// What the admin sends to create or update a tournament.
export type TournamentInput = {
  name: string;
  game_ID: number;
  description: string;
  start_date: string; // 'YYYY-MM-DD'
  max_teams: number;
  status: TournamentStatus;
};
export type Tournament = TournamentInput & { id: number };
export type TournamentResponse = { tournament: Tournament };

// One row of the public list.
export type TournamentSummary = {
  id: number;
  name: string;
  game_name: string;
  start_date: string;
  max_teams: number;
  registered_count: number;
};
export type TournamentsResponse = { tournaments: TournamentSummary[] };

// The public detail page adds the description and the game id.
export type PublicTournament = TournamentSummary & { game_ID: number; description: string };
export type PublicTournamentResponse = { tournament: PublicTournament };

// The admin list shows the status too.
export type AdminTournamentSummary = TournamentSummary & { status: TournamentStatus };
export type AdminTournamentsResponse = { tournaments: AdminTournamentSummary[] };
