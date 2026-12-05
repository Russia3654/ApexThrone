import { gameBanner } from './gameBanner';

test('every known game has its own banner', () => {
  const names = ['Valorant', 'League of Legends', 'Counter-Strike 2', 'Dota 2', 'Fortnite'];
  expect(new Set(names.map(gameBanner)).size).toBe(5);
});

test('an unknown game gets the neutral banner', () => {
  expect(gameBanner('Chess')).toBe(gameBanner('Other'));
  expect(gameBanner('Chess')).not.toBe(gameBanner('Valorant'));
});
