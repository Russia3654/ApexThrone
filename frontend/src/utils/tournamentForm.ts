import { TournamentFormValues } from '../types/forms';
import { Tournament, TournamentInput } from '../types/tournaments';

export const EMPTY_TOURNAMENT_VALUES: TournamentFormValues = {
  name: '',
  game_ID: '',
  description: '',
  start_date: '',
  max_teams: '8',
  status: 'draft',
};

export function toTournamentValues(tournament: Tournament): TournamentFormValues {
  return {
    name: tournament.name,
    game_ID: String(tournament.game_ID),
    description: tournament.description,
    start_date: tournament.start_date,
    max_teams: String(tournament.max_teams),
    status: tournament.status,
  };
}

export function toTournamentInput(values: TournamentFormValues): TournamentInput {
  return {
    name: values.name.trim(),
    game_ID: Number(values.game_ID),
    description: values.description,
    start_date: values.start_date,
    max_teams: Number(values.max_teams),
    status: values.status,
  };
}

export function validateTournament(values: TournamentFormValues): string | null {
  const nameLength = values.name.trim().length;
  if (nameLength < 3 || nameLength > 100) return 'Name: 3 to 100 characters.';
  if (values.game_ID === '') return 'Choose a game.';
  if (values.start_date === '') return 'Choose a start date.';
  const places = Number(values.max_teams);
  if (!Number.isInteger(places) || places < 2 || places > 64) {
    return 'Maximum teams: a whole number from 2 to 64.';
  }
  if (values.description.length > 2000) return 'Description: at most 2000 characters.';
  return null;
}
