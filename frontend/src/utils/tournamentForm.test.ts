import { Tournament } from '../types/tournaments';
import { TournamentFormValues } from '../types/forms';
import {
  EMPTY_TOURNAMENT_VALUES,
  toTournamentInput,
  toTournamentValues,
  validateTournament,
} from './tournamentForm';

const valid: TournamentFormValues = {
  name: 'Spring Cup',
  game_ID: '2',
  description: 'Open to all teams',
  start_date: '2031-01-05',
  max_teams: '8',
  status: 'published',
};

test('a new tournament starts as an empty draft of 8 places', () => {
  expect(EMPTY_TOURNAMENT_VALUES).toEqual({
    name: '',
    game_ID: '',
    description: '',
    start_date: '',
    max_teams: '8',
    status: 'draft',
  });
});

test('toTournamentValues turns the numbers of a stored tournament into text for the inputs', () => {
  const tournament: Tournament = {
    id: 5,
    name: 'Spring Cup',
    game_ID: 2,
    description: 'Open to all teams',
    start_date: '2031-01-05',
    max_teams: 8,
    status: 'published',
  };

  expect(toTournamentValues(tournament)).toEqual(valid);
});

test('toTournamentInput sends numbers for the number fields and trims the name', () => {
  expect(toTournamentInput({ ...valid, name: '  Spring Cup ' })).toEqual({
    name: 'Spring Cup',
    game_ID: 2,
    description: 'Open to all teams',
    start_date: '2031-01-05',
    max_teams: 8,
    status: 'published',
  });
});

test('a complete form has no problem', () => {
  expect(validateTournament(valid)).toBeNull();
});

test('the name needs 3 to 100 characters, counted after trimming', () => {
  expect(validateTournament({ ...valid, name: 'ab' })).toBe('Name: 3 to 100 characters.');
  expect(validateTournament({ ...valid, name: '  ab  ' })).toBe('Name: 3 to 100 characters.');
  expect(validateTournament({ ...valid, name: 'a'.repeat(101) })).toBe(
    'Name: 3 to 100 characters.',
  );
  expect(validateTournament({ ...valid, name: 'a'.repeat(100) })).toBeNull();
});

test('a game must be chosen', () => {
  expect(validateTournament({ ...valid, game_ID: '' })).toBe('Choose a game.');
});

test('a start date must be chosen', () => {
  expect(validateTournament({ ...valid, start_date: '' })).toBe('Choose a start date.');
});

test('the maximum number of teams is a whole number from 2 to 64', () => {
  const message = 'Maximum teams: a whole number from 2 to 64.';

  expect(validateTournament({ ...valid, max_teams: '1' })).toBe(message);
  expect(validateTournament({ ...valid, max_teams: '65' })).toBe(message);
  expect(validateTournament({ ...valid, max_teams: '' })).toBe(message);
  expect(validateTournament({ ...valid, max_teams: '4.5' })).toBe(message);
  expect(validateTournament({ ...valid, max_teams: '2' })).toBeNull();
  expect(validateTournament({ ...valid, max_teams: '64' })).toBeNull();
});

test('the description has at most 2000 characters', () => {
  expect(validateTournament({ ...valid, description: 'a'.repeat(2001) })).toBe(
    'Description: at most 2000 characters.',
  );
  expect(validateTournament({ ...valid, description: 'a'.repeat(2000) })).toBeNull();
});
