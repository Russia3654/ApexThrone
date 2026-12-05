import { TournamentSummary } from '../types/tournaments';
import { gamesOf } from './filterByGame';

export type TournamentStats = {
  open: number; // tournaments that still have a free place
  teams: number; // teams registered over all of them
  nextStart: string | null; // start date of the soonest, "YYYY-MM-DD"
  games: number;
};

// The four numbers of the strip on the Tournaments page, from the list already loaded.
export function tournamentStats(tournaments: TournamentSummary[]): TournamentStats {
  const dates = tournaments.map((item) => item.start_date).sort();
  return {
    open: tournaments.filter((item) => item.registered_count < item.max_teams).length,
    teams: tournaments.reduce((sum, item) => sum + item.registered_count, 0),
    nextStart: dates[0] ?? null,
    games: gamesOf(tournaments).length,
  };
}
