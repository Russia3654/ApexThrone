import { render, screen } from '@testing-library/react';
import GameTile from './GameTile';

function show(name: string, teamSize: number) {
  render(
    <ul>
      <GameTile name={name} teamSize={teamSize} />
    </ul>,
  );
  return screen.getByRole('listitem');
}

test('shows the game name as a heading and its team size', () => {
  show('Valorant', 5);

  expect(screen.getByRole('heading', { name: 'Valorant' })).toBeInTheDocument();
  expect(screen.getByText('5 players per team')).toBeInTheDocument();
});

test('uses the accent colour of the game', () => {
  const tile = show('Valorant', 5);

  expect(tile).toHaveClass('from-crimson');
});

test('a game without its own colour falls back to gold', () => {
  const tile = show('A New Game', 4);

  expect(tile).toHaveClass('from-gold');
});
