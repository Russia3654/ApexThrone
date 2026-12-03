import { gameAccent } from './gameAccents';

test.each([
  ['Valorant', 'from-crimson'],
  ['League of Legends', 'from-cyan'],
  ['Counter-Strike 2', 'from-gold'],
  ['Dota 2', 'from-crimson'],
  ['Fortnite', 'from-cyan'],
])('%s has its own accent colour', (name, accent) => {
  expect(gameAccent(name)).toBe(accent);
});

test('a game that is not in the list gets the default gold accent', () => {
  expect(gameAccent('A New Game')).toBe('from-gold');
});
