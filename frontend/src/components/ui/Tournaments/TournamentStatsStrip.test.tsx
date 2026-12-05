import { render, screen } from '@testing-library/react';
import TournamentStatsStrip from './TournamentStatsStrip';

test('shows the four numbers', () => {
  render(
    <TournamentStatsStrip stats={{ open: 3, teams: 14, nextStart: '2031-02-01', games: 2 }} />,
  );

  expect(screen.getByText('Open now')).toBeInTheDocument();
  expect(screen.getByText('Teams registered')).toBeInTheDocument();
  expect(screen.getByText('14')).toBeInTheDocument();
  expect(screen.getByText('1 February 2031')).toBeInTheDocument();
  expect(screen.getByText('3')).toBeInTheDocument();
});

test('without a next start it shows a dash', () => {
  render(<TournamentStatsStrip stats={{ open: 0, teams: 0, nextStart: null, games: 0 }} />);

  expect(screen.getByText('-')).toBeInTheDocument();
});
