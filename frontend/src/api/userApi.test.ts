import { getCurrentUser, loginUser, logoutUser, registerUser } from './userApi';

let mockUseMock = false;
jest.mock('./config', () => ({
  get USE_MOCK() {
    return mockUseMock;
  },
}));

const fetchMock = jest.fn();
const user = { id: 7, username: 'player_one' };
const credentials = { username: 'player_one', password: 'fake-test-password' };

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

beforeEach(() => {
  mockUseMock = false;
  fetchMock.mockReset();
  global.fetch = fetchMock;
});

test('register sends the credentials and returns the new user', async () => {
  serverAnswers(201, { user });

  await expect(registerUser(credentials)).resolves.toEqual(user);
  expect(fetchMock).toHaveBeenCalledWith(
    '/api/user/register',
    jsonPost(JSON.stringify(credentials)),
  );
});

test('login sends the credentials and returns the user', async () => {
  serverAnswers(200, { user });

  await expect(loginUser(credentials)).resolves.toEqual(user);
  expect(fetchMock).toHaveBeenCalledWith('/api/user/login', jsonPost(JSON.stringify(credentials)));
});

test.each([
  [401, 'Invalid credentials'],
  [409, 'Username already used'],
  [429, 'Too many attempts, try again later'],
])('a refusal (%i) passes on the server message', async (status, message) => {
  serverAnswers(status, { error: message });

  await expect(loginUser(credentials)).rejects.toMatchObject({ status, message });
});

test('getCurrentUser returns the user when there is a session', async () => {
  serverAnswers(200, { user });

  await expect(getCurrentUser()).resolves.toEqual(user);
  expect(fetchMock).toHaveBeenCalledWith('/api/user/me');
});

test('getCurrentUser returns null on 401: nobody is logged in', async () => {
  serverAnswers(401, { error: 'Not logged in' });

  await expect(getCurrentUser()).resolves.toBeNull();
});

test('getCurrentUser does not hide other failures', async () => {
  serverAnswers(500, { error: 'Server error' });

  await expect(getCurrentUser()).rejects.toMatchObject({ status: 500 });
});

test('logout is a POST without a body', async () => {
  serverAnswers(200, { ok: true });

  await expect(logoutUser()).resolves.toBeUndefined();
  expect(fetchMock).toHaveBeenCalledWith('/api/user/logout', jsonPost(undefined));
});

test('in mock mode nobody is logged in and the server is not called', async () => {
  mockUseMock = true;

  await expect(getCurrentUser()).resolves.toBeNull();
  expect(fetchMock).not.toHaveBeenCalled();
});
