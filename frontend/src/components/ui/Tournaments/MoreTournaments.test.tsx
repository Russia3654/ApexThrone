import { ReactNode } from 'react';
import { render, screen } from '@testing-library/react';
import { TournamentsState } from '../../../hooks/useTournaments';
import { TournamentSummary } from '../../../types/tournaments';
import MoreTournaments from './MoreTournaments';

// Jest 27 cannot load react-router-dom v7: Link is a plain anchor here.
jest.mock('react-router-dom', () => {
  const { createElement } = jest.requireActual('react');
  return {
    Link: ({ to, children, className }: { to: string; children: ReactNode; className?: string }) =>
      createElement('a', { href: to, className }, children),
  };
});

function cup(id: number, name: string): TournamentSummary {
  return {
    id,
    name,
    game_name: 'Valorant',
    start_date: '2031-01-05',
    max_teams: 8,
    registered_count: 2,
  };
}

function show(state: TournamentsState, currentId = 1) {
  render(<MoreTournaments state={state} currentId={currentId} />);
}

test('lists the other tournaments with their game and date, each as a link', () => {
  show({ status: 'ready', tournaments: [cup(1, 'Spring Cup'), cup(2, 'Winter Cup')] });

  const link = screen.getByRole('link', { name: /Winter Cup/ });
  expect(link).toHaveAttribute('href', '/tournaments/2');
  expect(link).toHaveTextContent('Valorant · 5 January 2031');
});

test('does not list the tournament being viewed', () => {
  show({ status: 'ready', tournaments: [cup(1, 'Spring Cup'), cup(2, 'Winter Cup')] });

  expect(screen.queryByRole('link', { name: /Spring Cup/ })).not.toBeInTheDocument();
});

test('shows at most three tournaments', () => {
  show({
    status: 'ready',
    tournaments: [cup(1, 'A'), cup(2, 'B'), cup(3, 'C'), cup(4, 'D'), cup(5, 'E')],
  });

  expect(screen.getAllByRole('link')).toHaveLength(3);
});

test('shows nothing when there is no other tournament', () => {
  show({ status: 'ready', tournaments: [cup(1, 'Spring Cup')] });

  expect(screen.queryByRole('heading', { name: 'More tournaments' })).not.toBeInTheDocument();
});

test('shows a loading message', () => {
  show({ status: 'loading' });

  expect(screen.getByRole('status')).toHaveTextContent('Loading...');
});

test('shows the error as an alert', () => {
  show({ status: 'error', message: 'The tournaments could not be loaded.' });

  expect(screen.getByRole('alert')).toHaveTextContent('The tournaments could not be loaded.');
});
