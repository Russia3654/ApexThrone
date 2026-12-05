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
// One row of "my tournaments": a team of mine registered for a tournament (GET /user/tournaments).
export type MyRegistration = {
  tournament_id: number;
  tournament_name: string;
  game_name: string;
  start_date: string;
  team_id: number;
  team_name: string;
};
export type MyRegistrationsResponse = { registrations: MyRegistration[] };

export type TournamentsResponse = { tournaments: TournamentSummary[] };

// A team registered for a tournament (approved teams only, the server decides).
export type Participant = { id: number; name: string };

// The public detail page adds the description, the game id and the registered teams.
export type PublicTournament = TournamentSummary & {
  game_ID: number;
  description: string;
  teams: Participant[];
};
export type PublicTournamentResponse = { tournament: PublicTournament };

// The admin list shows the status too.
export type AdminTournamentSummary = TournamentSummary & { status: TournamentStatus };
export type AdminTournamentsResponse = { tournaments: AdminTournamentSummary[] };
