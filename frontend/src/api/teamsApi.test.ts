import {
  createTeam,
  getAdminTeams,
  getGames,
  getMyTeams,
  getTeamMembers,
  setTeamStatus,
} from './teamsApi';

const fetchMock = jest.fn();

function serverAnswers(status: number, body: unknown) {
  fetchMock.mockResolvedValue({
    ok: status >= 200 && status < 300,
    status,
    json: () => Promise.resolve(body),
  });
}

function jsonPost(body: string) {
  return { method: 'POST', headers: { 'Content-Type': 'application/json' }, body };
}

beforeEach(() => {
  fetchMock.mockReset();
  global.fetch = fetchMock;
});

test('getGames returns the games list', async () => {
  const games = [{ id: 1, name: 'Valorant', team_size: 5 }];
  serverAnswers(200, { games });

  await expect(getGames()).resolves.toEqual(games);
  expect(fetchMock).toHaveBeenCalledWith('/api/games');
});

test('getMyTeams returns the teams of the logged-in user', async () => {
  const teams = [
    {
      id: 3,
      name: 'Wolves',
      status: 'pending',
      game_name: 'Valorant',
      team_size: 5,
      role: 'captain',
    },
  ];
  serverAnswers(200, { teams });

  await expect(getMyTeams()).resolves.toEqual(teams);
  expect(fetchMock).toHaveBeenCalledWith('/api/user/teams');
});

test('createTeam sends only the name and the game', async () => {
  const input = { name: 'Wolves', game_ID: 1 };
  const team = { id: 3, ...input, status: 'pending' };
  serverAnswers(201, { team });

  await expect(createTeam(input)).resolves.toEqual(team);
  expect(fetchMock).toHaveBeenCalledWith('/api/user/teams', jsonPost(JSON.stringify(input)));
});

test('createTeam passes on a used name', async () => {
  serverAnswers(409, { error: 'Team name already used' });

  await expect(createTeam({ name: 'Wolves', game_ID: 1 })).rejects.toMatchObject({
    status: 409,
    message: 'Team name already used',
  });
});

test('getAdminTeams returns every team', async () => {
  const teams = [
    { id: 3, name: 'Wolves', status: 'pending', game_name: 'Valorant', owner: 'player_one' },
  ];
  serverAnswers(200, { teams });

  await expect(getAdminTeams()).resolves.toEqual(teams);
  expect(fetchMock).toHaveBeenCalledWith('/api/admin/teams');
});

test('setTeamStatus posts the decision for that team', async () => {
  const team = { id: 3, name: 'Wolves', status: 'approved' };
  serverAnswers(200, { team });

  await expect(setTeamStatus(3, 'approved')).resolves.toEqual(team);
  expect(fetchMock).toHaveBeenCalledWith(
    '/api/admin/team/status?id=3',
    jsonPost('{"status":"approved"}'),
  );
});

test('getTeamMembers asks for the team and returns its members', async () => {
  const members = [
    { id: 1, username: 'ana', role: 'captain', label: null },
    { id: 2, username: 'ben', role: 'player', label: 'Ben' },
  ];
  serverAnswers(200, {
    team: { id: 3, name: 'Wolves', status: 'approved', game_name: 'Valorant' },
    members,
  });

  await expect(getTeamMembers(3)).resolves.toEqual(members);
  expect(fetchMock).toHaveBeenCalledWith('/api/user/team?id=3');
});
