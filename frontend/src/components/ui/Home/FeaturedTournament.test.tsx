import { render, screen } from '@testing-library/react';
import { ReactNode } from 'react';
import FeaturedTournament from './FeaturedTournament';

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

test('shows the name, the game, the teams and a countdown in days', () => {
  render(
    <FeaturedTournament
      tournament={{
        id: 7,
        name: 'Winter Cup',
        game_name: 'Valorant',
        start_date: '2026-12-12',
        max_teams: 16,
        registered_count: 6,
      }}
    />,
  );

  expect(screen.getByRole('heading', { name: 'Winter Cup' })).toBeInTheDocument();
  expect(screen.getByText('6 / 16 teams')).toBeInTheDocument();
  expect(screen.getByText('02')).toBeInTheDocument(); // 2 days left
  expect(screen.getByRole('link', { name: 'View tournament' })).toHaveAttribute(
    'href',
    '/tournaments/7',
  );
});
