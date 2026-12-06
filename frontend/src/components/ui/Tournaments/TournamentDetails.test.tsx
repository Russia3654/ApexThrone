import { render, screen } from '@testing-library/react';
import { TournamentState } from '../../../hooks/useTournament';
import { PublicTournament } from '../../../types/tournaments';
import TournamentDetails from './TournamentDetails';

const tournament: PublicTournament = {
  id: 4,
  name: 'Spring Cup',
  game_ID: 1,
  game_name: 'Valorant',
  description: 'Open to all teams',
  start_date: '2031-01-05',
  max_teams: 8,
  registered_count: 2,
  teams: [
    { id: 1, name: 'Wolves' },
    { id: 2, name: 'Lions' },
  ],
};

function show(state: TournamentState) {
  render(<TournamentDetails state={state} />);
}

test('shows a loading message', () => {
  show({ status: 'loading' });

  expect(screen.getByRole('status')).toHaveTextContent('Loading tournament...');
});

test('shows the error message as an alert', () => {
  show({ status: 'error', message: 'This tournament is not available.' });

  expect(screen.getByRole('alert')).toHaveTextContent('This tournament is not available.');
});

test('shows the tournament with its game, date, places and description', () => {
  show({ status: 'ready', tournament });

  expect(screen.getByRole('heading', { level: 1, name: 'Spring Cup' })).toBeInTheDocument();
  expect(screen.getByText('Valorant')).toBeInTheDocument();
  expect(screen.getByText('5 January 2031')).toBeInTheDocument();
  expect(screen.getByText('2 / 8 teams')).toBeInTheDocument();
  expect(screen.getByText('Open to all teams')).toBeInTheDocument();
  expect(screen.queryByText('Full')).not.toBeInTheDocument();
});

test('marks a full tournament', () => {
  show({ status: 'ready', tournament: { ...tournament, registered_count: 8 } });

  expect(screen.getByText('Full')).toBeInTheDocument();
});

test('shows text from the admin as plain text, not as HTML', () => {
  show({
    status: 'ready',
    tournament: { ...tournament, description: '<b>bold</b>' },
  });

  expect(screen.getByText('<b>bold</b>')).toBeInTheDocument();
});

test('a tournament that is over is marked Finished, without open places', () => {
  show({ status: 'ready', tournament: { ...tournament, start_date: '2020-01-05' } });

  expect(screen.getByText('Finished')).toBeInTheDocument();
  expect(screen.queryByText('Open')).not.toBeInTheDocument();
  expect(screen.queryByText('Open slot')).not.toBeInTheDocument();
});

test('a tournament that is over with no teams says nobody took part', () => {
  show({
    status: 'ready',
    tournament: { ...tournament, start_date: '2020-01-05', registered_count: 0, teams: [] },
  });

  expect(screen.getByText('No team took part.')).toBeInTheDocument();
  expect(screen.queryByText('Be the first team to register.')).not.toBeInTheDocument();
});

test('shows the registered teams', () => {
  show({ status: 'ready', tournament });

  expect(screen.getByRole('heading', { name: 'Participants' })).toBeInTheDocument();
  expect(screen.getByText('Wolves')).toBeInTheDocument();
  expect(screen.getByText('Lions')).toBeInTheDocument();
});
