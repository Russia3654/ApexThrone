import { getMyRegistrations, getTournament, getTournaments, registerTeam } from './tournamentsApi';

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

test('getTournaments returns the published tournaments', async () => {
  const tournaments = [
    {
      id: 1,
      name: 'Spring Cup',
      game_name: 'Valorant',
      start_date: '2031-01-01',
      max_teams: 8,
      registered_count: 2,
    },
  ];
  serverAnswers(200, { tournaments });

  await expect(getTournaments()).resolves.toEqual(tournaments);
  expect(fetchMock).toHaveBeenCalledWith('/api/tournaments');
});

test('getTournaments returns an empty list when there is nothing to show', async () => {
  serverAnswers(200, { tournaments: [] });

  await expect(getTournaments()).resolves.toEqual([]);
});

test('getTournament asks for one tournament by id', async () => {
  const tournament = {
    id: 4,
    name: 'Spring Cup',
    game_ID: 1,
    game_name: 'Valorant',
    description: 'Open to all teams',
    start_date: '2031-01-01',
    max_teams: 8,
    registered_count: 2,
  };
  serverAnswers(200, { tournament });

  await expect(getTournament(4)).resolves.toEqual(tournament);
  expect(fetchMock).toHaveBeenCalledWith('/api/tournament?id=4');
});

test('getTournament passes on a hidden or unknown tournament', async () => {
  serverAnswers(404, { error: 'Tournament not found' });

  await expect(getTournament(9)).rejects.toMatchObject({
    status: 404,
    message: 'Tournament not found',
  });
});

test('registerTeam sends the tournament and the team', async () => {
  serverAnswers(201, { ok: true });

  await expect(registerTeam(4, 7)).resolves.toBeUndefined();
  expect(fetchMock).toHaveBeenCalledWith(
    '/api/user/tournament/register',
    jsonPost(JSON.stringify({ tournament_ID: 4, team_ID: 7 })),
  );
});

test('registerTeam passes on the reason it was refused', async () => {
  serverAnswers(409, { error: 'Tournament is full' });

  await expect(registerTeam(4, 7)).rejects.toMatchObject({
    status: 409,
    message: 'Tournament is full',
  });
});

test('getTournaments(true) asks for the past tournaments', async () => {
  serverAnswers(200, { tournaments: [] });

  await getTournaments(true);

  expect(fetchMock).toHaveBeenCalledWith('/api/tournaments?past=1');
});

test('getMyRegistrations returns the registrations of my teams', async () => {
  const registrations = [
    {
      tournament_id: 1,
      tournament_name: 'Spring Cup',
      game_name: 'Valorant',
      start_date: '2031-01-01',
      team_id: 3,
      team_name: 'Wolves',
    },
  ];
  serverAnswers(200, { registrations });

  await expect(getMyRegistrations()).resolves.toEqual(registrations);
  expect(fetchMock).toHaveBeenCalledWith('/api/user/tournaments');
});
