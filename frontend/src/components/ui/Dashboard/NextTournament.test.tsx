import { render, screen } from '@testing-library/react';
import { ReactNode } from 'react';
import NextTournament from './NextTournament';

jest.mock('react-router-dom', () => {
  const { createElement } = jest.requireActual('react');
  return {
    Link: ({ to, children, className }: { to: string; children: ReactNode; className?: string }) =>
      createElement('a', { href: to, className }, children),
  };
});

beforeEach(() => {
  jest.useFakeTimers('modern');
  jest.setSystemTime(new Date(2026, 11, 10, 0, 0, 0));
});
afterEach(() => jest.useRealTimers());

test('shows the next registered tournament with a countdown and a link', () => {
  render(
    <NextTournament
      next={{
        tournament_id: 7,
        tournament_name: 'Winter Cup',
        game_name: 'Valorant',
        start_date: '2026-12-12',
        team_id: 3,
        team_name: 'Wolves',
      }}
    />,
  );

  expect(screen.getByText('Winter Cup')).toBeInTheDocument();
  expect(screen.getByText('2d 00h 00m')).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'View tournament' })).toHaveAttribute(
    'href',
    '/tournaments/7',
  );
});

test('without a registration it invites to browse tournaments', () => {
  render(<NextTournament next={null} />);

  expect(screen.getByRole('link', { name: 'Browse tournaments' })).toHaveAttribute(
    'href',
    '/tournaments',
  );
});
