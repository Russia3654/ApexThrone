import { MyTeam } from '../types/teams';
import { MyRegistration, TournamentSummary } from '../types/tournaments';
import { nextRegistration, onboardingSteps, openForMyTeams, progressPercent } from './userOverview';

const team = (id: number, over: Partial<MyTeam> = {}): MyTeam => ({
  id,
  name: `Team ${id}`,
  status: 'approved',
  game_ID: 1,
  game_name: 'Valorant',
  team_size: 5,
  role: 'captain',
  ...over,
});

const row = (tournament_id: number, team_id: number, start_date: string): MyRegistration => ({
  tournament_id,
  tournament_name: `Cup ${tournament_id}`,
  game_name: 'Valorant',
  start_date,
  team_id,
  team_name: `Team ${team_id}`,
});

const cup = (id: number, over: Partial<TournamentSummary> = {}): TournamentSummary => ({
  id,
  name: `Cup ${id}`,
  game_name: 'Valorant',
  start_date: '2031-01-01',
  max_teams: 8,
  registered_count: 2,
  ...over,
});

describe('onboardingSteps', () => {
  test('a new user has only the account step done', () => {
    const steps = onboardingSteps([], []);

    expect(steps.map((step) => step.done)).toEqual([true, false, false, false]);
    expect(progressPercent(steps)).toBe(25);
  });

  test('a pending team counts as created, not approved', () => {
    const steps = onboardingSteps([team(1, { status: 'pending' })], []);

    expect(steps.map((step) => step.done)).toEqual([true, true, false, false]);
  });

  test('everything done is 100 percent', () => {
    const steps = onboardingSteps([team(1)], [row(1, 1, '2031-01-01')]);

    expect(progressPercent(steps)).toBe(100);
  });
});

describe('nextRegistration', () => {
  const now = new Date(2026, 11, 10, 15, 0, 0);

  test('returns the soonest one that has not passed', () => {
    const rows = [row(1, 1, '2027-02-01'), row(2, 1, '2026-12-20'), row(3, 1, '2026-12-01')];

    expect(nextRegistration(rows, now)?.tournament_id).toBe(2);
  });

  test('today still counts', () => {
    expect(nextRegistration([row(1, 1, '2026-12-10')], now)?.tournament_id).toBe(1);
  });

  test('returns null when nothing is ahead', () => {
    expect(nextRegistration([row(1, 1, '2026-12-01')], now)).toBeNull();
    expect(nextRegistration([], now)).toBeNull();
  });
});

describe('openForMyTeams', () => {
  test('lists a tournament of the same game where I captain an approved team', () => {
    const result = openForMyTeams([cup(1)], [team(1)], []);

    expect(result).toHaveLength(1);
    expect(result[0].teams.map((t) => t.id)).toEqual([1]);
  });

  test('skips other games, players, pending teams and full tournaments', () => {
    const tournaments = [cup(1, { game_name: 'Dota 2' }), cup(2, { registered_count: 8 })];
    const teams = [team(1, { role: 'player' }), team(2, { status: 'pending' })];

    expect(openForMyTeams([cup(3), ...tournaments], teams, [])).toEqual([]);
  });

  test('skips a team that is already registered, keeps its sibling', () => {
    const result = openForMyTeams([cup(1)], [team(1), team(2)], [row(1, 1, '2031-01-01')]);

    expect(result[0].teams.map((t) => t.id)).toEqual([2]);
  });
});
