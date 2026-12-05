import { TournamentSummary } from '../types/tournaments';
import { filterByGame, gamesOf } from './filterByGame';

function cup(id: number, game: string): TournamentSummary {
  return {
    id,
    name: `Cup ${id}`,
    game_name: game,
    start_date: '2031-01-05',
    max_teams: 8,
    registered_count: 0,
  };
}
const list = [cup(1, 'Valorant'), cup(2, 'Dota 2'), cup(3, 'Valorant')];

test('null keeps every tournament', () => {
  expect(filterByGame(list, null)).toHaveLength(3);
});

test('a game keeps only its tournaments', () => {
  expect(filterByGame(list, 'Valorant').map((item) => item.id)).toEqual([1, 3]);
});

test('a game without tournaments gives an empty list', () => {
  expect(filterByGame(list, 'Fortnite')).toEqual([]);
});

test('gamesOf lists each game once', () => {
  expect(gamesOf(list)).toEqual(['Valorant', 'Dota 2']);
});
