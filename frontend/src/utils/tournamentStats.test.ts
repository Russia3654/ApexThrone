import { TournamentSummary } from '../types/tournaments';
import { tournamentStats } from './tournamentStats';

const cup = (id: number, over: Partial<TournamentSummary> = {}): TournamentSummary => ({
  id,
  name: `Cup ${id}`,
  game_name: 'Valorant',
  start_date: '2031-01-01',
  max_teams: 8,
  registered_count: 2,
  ...over,
});

test('counts open tournaments, registered teams, the soonest start and the games', () => {
  const stats = tournamentStats([
    cup(1, { start_date: '2031-03-01', registered_count: 8 }),
    cup(2, { start_date: '2031-02-01', game_name: 'Dota 2' }),
    cup(3, { start_date: '2031-04-01', registered_count: 4 }),
  ]);

  expect(stats).toEqual({ open: 2, teams: 14, nextStart: '2031-02-01', games: 2 });
});

test('an empty list gives zeros and no start date', () => {
  expect(tournamentStats([])).toEqual({ open: 0, teams: 0, nextStart: null, games: 0 });
});
