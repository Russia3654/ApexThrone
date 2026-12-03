import { render, screen } from '@testing-library/react';
import { GamesState } from '../../../hooks/useGames';
import GamesSection from './GamesSection';

function show(state: GamesState) {
  render(<GamesSection state={state} />);
}

test('while loading it says so and shows no tiles', () => {
  show({ status: 'loading' });

  expect(screen.getByRole('status')).toHaveTextContent('Loading games...');
  expect(screen.queryByRole('listitem')).not.toBeInTheDocument();
});

test('an error is announced', () => {
  show({ status: 'error', message: 'The games could not be loaded.' });

  expect(screen.getByRole('alert')).toHaveTextContent('The games could not be loaded.');
});

test('without any game it says so', () => {
  show({ status: 'ready', games: [] });

  expect(screen.getByText('No games are available yet.')).toBeInTheDocument();
  expect(screen.queryByRole('list')).not.toBeInTheDocument();
});

test('shows one tile per game', () => {
  show({
    status: 'ready',
    games: [
      { id: 1, name: 'Valorant', team_size: 5 },
      { id: 2, name: 'Fortnite', team_size: 4 },
    ],
  });

  expect(screen.getAllByRole('listitem')).toHaveLength(2);
  expect(screen.getByRole('heading', { name: 'Valorant' })).toBeInTheDocument();
  expect(screen.getByText('4 players per team')).toBeInTheDocument();
});
