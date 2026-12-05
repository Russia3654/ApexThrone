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

function bannerOf(name: string): string | null {
  const { unmount } = render(
    <ul>
      <GameTile name={name} teamSize={5} />
    </ul>,
  );
  const src = screen.getAllByRole('presentation').slice(-1)[0].getAttribute('src');
  unmount();
  return src;
}

test('shows the banner of the game, and a neutral one for an unknown game', () => {
  const known = bannerOf('Valorant');
  const unknown = bannerOf('A New Game');

  expect(known).toBeTruthy();
  expect(unknown).toBeTruthy();
  expect(known).not.toBe(unknown);
});

test('shows no ranking number, because the games are not ranked', () => {
  show('Valorant', 5);

  expect(screen.queryByText('01')).not.toBeInTheDocument();
});
