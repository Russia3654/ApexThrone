import { ReactNode } from 'react';
import { render, screen } from '@testing-library/react';
import { MyTeam } from '../../../types/teams';
import { TournamentSummary } from '../../../types/tournaments';
import OpenForYourTeams from './OpenForYourTeams';

jest.mock('react-router-dom', () => {
  const { createElement } = jest.requireActual('react');
  return {
    Link: ({ to, children, className }: { to: string; children: ReactNode; className?: string }) =>
      createElement('a', { href: to, className }, children),
  };
});

const tournament: TournamentSummary = {
  id: 4,
  name: 'Winter Cup',
  game_name: 'Valorant',
  start_date: '2026-12-20',
  max_teams: 8,
  registered_count: 2,
};
const team = { id: 7, name: 'Wolves' } as MyTeam;

test('lists the open tournaments with a register link', () => {
  render(<OpenForYourTeams items={[{ tournament, teams: [team] }]} />);

  expect(screen.getByRole('heading', { name: 'Open for your teams' })).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'Winter Cup' })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Register' })).toHaveAttribute('href', '/tournaments/4');
});

test('with nothing open it says so and links to the tournaments', () => {
  render(<OpenForYourTeams items={[]} />);

  expect(screen.getByText('Nothing open right now')).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Browse tournaments' })).toHaveAttribute(
    'href',
    '/tournaments',
  );
});

test('while loading it shows the loading state and no list', () => {
  render(<OpenForYourTeams items={null} />);

  expect(screen.getByRole('status')).toBeInTheDocument();
  expect(screen.queryByRole('link')).not.toBeInTheDocument();
});
