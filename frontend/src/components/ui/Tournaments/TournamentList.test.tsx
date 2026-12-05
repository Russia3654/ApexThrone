import { render, screen } from '@testing-library/react';
import { ReactNode } from 'react';
import { TournamentsState } from '../../../hooks/useTournaments';
import { TournamentSummary } from '../../../types/tournaments';
import TournamentList from './TournamentList';

// Jest 27 cannot load react-router-dom v7, so Link is replaced by a plain <a> in this test.
jest.mock('react-router-dom', () => {
  const { createElement } = jest.requireActual('react');
  return {
    Link: ({ to, children, className }: { to: string; children: ReactNode; className?: string }) =>
      createElement('a', { href: to, className }, children),
  };
});

function cup(id: number, registered: number): TournamentSummary {
  return {
    id,
    name: `Cup ${id}`,
    game_name: 'Valorant',
    start_date: '2031-01-05',
    max_teams: 8,
    registered_count: registered,
  };
}

function show(state: TournamentsState, limit?: number) {
  render(<TournamentList state={state} limit={limit} />);
}

test('shows a loading message', () => {
  show({ status: 'loading' });

  expect(screen.getByRole('status')).toHaveTextContent('Loading tournaments...');
});

test('shows the error message as an alert', () => {
  show({ status: 'error', message: 'The tournaments could not be loaded.' });

  expect(screen.getByRole('alert')).toHaveTextContent('The tournaments could not be loaded.');
});

test('shows a friendly text when there are no tournaments', () => {
  show({ status: 'ready', tournaments: [] });

  expect(screen.getByText('No tournaments announced yet. Check back soon.')).toBeInTheDocument();
  expect(screen.queryByRole('list')).not.toBeInTheDocument();
});

test('shows one card per tournament with its details and a link to it', () => {
  show({ status: 'ready', tournaments: [cup(1, 2), cup(2, 0)] });

  expect(screen.getAllByRole('listitem')).toHaveLength(2);
  expect(screen.getByRole('link', { name: 'Cup 1' })).toHaveAttribute('href', '/tournaments/1');
  expect(screen.getAllByText('Valorant')).toHaveLength(2);
  expect(screen.getAllByText('5 January 2031')).toHaveLength(2);
  expect(screen.getByText('2 / 8 teams')).toBeInTheDocument();
  expect(screen.getByText('0 / 8 teams')).toBeInTheDocument();
});

test('marks a full tournament', () => {
  show({ status: 'ready', tournaments: [cup(1, 8), cup(2, 3)] });

  expect(screen.getAllByText('Full')).toHaveLength(1);
});

test('shows only the first tournaments when a limit is given', () => {
  show({ status: 'ready', tournaments: [cup(1, 0), cup(2, 0), cup(3, 0)] }, 2);

  expect(screen.getAllByRole('listitem')).toHaveLength(2);
  expect(screen.queryByRole('link', { name: 'Cup 3' })).not.toBeInTheDocument();
});
