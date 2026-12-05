import { MyTeam } from '../types/teams';
import { registrableTeams } from './registrableTeams';

const ready: MyTeam = {
  id: 1,
  name: 'Wolves',
  status: 'approved',
  game_ID: 2,
  game_name: 'Valorant',
  team_size: 5,
  role: 'captain',
};

test('keeps an approved team of the right game that the user captains', () => {
  expect(registrableTeams([ready], 2)).toEqual([ready]);
});

test('drops a team of another game', () => {
  expect(registrableTeams([{ ...ready, game_ID: 3 }], 2)).toEqual([]);
});

test('drops a team that is pending or rejected', () => {
  const pending: MyTeam = { ...ready, id: 2, status: 'pending' };
  const rejected: MyTeam = { ...ready, id: 3, status: 'rejected' };

  expect(registrableTeams([pending, rejected], 2)).toEqual([]);
});

test('drops a team where the user is only a player', () => {
  expect(registrableTeams([{ ...ready, role: 'player' }], 2)).toEqual([]);
});

test('keeps the order and only the matching teams', () => {
  const second: MyTeam = { ...ready, id: 9, name: 'Lions' };
  const other: MyTeam = { ...ready, id: 5, game_ID: 4 };

  expect(registrableTeams([ready, other, second], 2)).toEqual([ready, second]);
});
