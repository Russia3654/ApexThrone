import { TournamentSummary } from '../types/tournaments';

// null means "all games".
export function filterByGame(
  tournaments: TournamentSummary[],
  game: string | null,
): TournamentSummary[] {
  return game === null ? tournaments : tournaments.filter((item) => item.game_name === game);
}

// The games that appear in the list, each once, in order of first appearance.
export function gamesOf(tournaments: TournamentSummary[]): string[] {
  return Array.from(new Set(tournaments.map((item) => item.game_name)));
}
