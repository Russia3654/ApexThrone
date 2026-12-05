import { MyTeam } from '../types/teams';
import { teamCounts } from './teamCounts';

const base: MyTeam = {
  id: 1,
  name: 'Wolves',
  status: 'pending',
  game_ID: 1,
  game_name: 'Valorant',
  team_size: 5,
  role: 'captain',
};

test('counts the teams by status', () => {
  const teams: MyTeam[] = [
    base,
    { ...base, id: 2, status: 'approved' },
    { ...base, id: 3, status: 'approved' },
    { ...base, id: 4, status: 'rejected' },
  ];

  expect(teamCounts(teams)).toEqual({ total: 4, approved: 2, pending: 1 });
});

test('no teams gives zeros', () => {
  expect(teamCounts([])).toEqual({ total: 0, approved: 0, pending: 0 });
});
