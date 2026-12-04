import {
  createTournament,
  deleteTournament,
  getAdminTournament,
  listAdminTournaments,
  updateTournament,
} from './adminTournamentsApi';

const fetchMock = jest.fn();

function serverAnswers(status: number, body: unknown) {
  fetchMock.mockResolvedValue({
    ok: status >= 200 && status < 300,
    status,
    json: () => Promise.resolve(body),
  });
}

function jsonPost(body: string | undefined) {
  return { method: 'POST', headers: { 'Content-Type': 'application/json' }, body };
}

const input = {
  name: 'Spring Cup',
  game_ID: 1,
  description: 'Open to all teams',
  start_date: '2031-01-01',
  max_teams: 8,
  status: 'draft' as const,
};

beforeEach(() => {
  fetchMock.mockReset();
  global.fetch = fetchMock;
});

test('listAdminTournaments returns every tournament with its status', async () => {
  const tournaments = [
    {
      id: 1,
      name: 'Spring Cup',
      game_name: 'Valorant',
      start_date: '2031-01-01',
      max_teams: 8,
      status: 'draft',
      registered_count: 0,
    },
  ];
  serverAnswers(200, { tournaments });

  await expect(listAdminTournaments()).resolves.toEqual(tournaments);
  expect(fetchMock).toHaveBeenCalledWith('/api/admin/tournaments');
});

test('getAdminTournament asks for one tournament by id', async () => {
  const tournament = { id: 4, ...input };
  serverAnswers(200, { tournament });

  await expect(getAdminTournament(4)).resolves.toEqual(tournament);
  expect(fetchMock).toHaveBeenCalledWith('/api/admin/tournament?id=4');
});

test('createTournament posts the six fields and returns the new tournament', async () => {
  const tournament = { id: 5, ...input };
  serverAnswers(201, { tournament });

  await expect(createTournament(input)).resolves.toEqual(tournament);
  expect(fetchMock).toHaveBeenCalledWith('/api/admin/tournaments', jsonPost(JSON.stringify(input)));
});

test('updateTournament posts to the update route of that id', async () => {
  const tournament = { id: 5, ...input, status: 'published' };
  serverAnswers(200, { tournament });

  await expect(updateTournament(5, { ...input, status: 'published' })).resolves.toEqual(tournament);
  expect(fetchMock).toHaveBeenCalledWith(
    '/api/admin/tournament/update?id=5',
    jsonPost(JSON.stringify({ ...input, status: 'published' })),
  );
});

test('updateTournament passes on a refused change', async () => {
  serverAnswers(409, { error: 'Fewer places than registered teams' });

  await expect(updateTournament(5, input)).rejects.toMatchObject({
    status: 409,
    message: 'Fewer places than registered teams',
  });
});

test('deleteTournament posts to the delete route and returns nothing', async () => {
  serverAnswers(200, { ok: true });

  await expect(deleteTournament(5)).resolves.toBeUndefined();
  expect(fetchMock).toHaveBeenCalledWith('/api/admin/tournament/delete?id=5', jsonPost(undefined));
});
