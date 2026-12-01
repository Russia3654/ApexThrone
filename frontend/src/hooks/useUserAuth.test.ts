import { act, renderHook, waitFor } from '@testing-library/react';
import { getCurrentUser, loginUser, logoutUser, registerUser } from '../api/userApi';
import { UserAuthProvider } from '../context/UserAuthContext';
import { useUserAuth } from './useUserAuth';

jest.mock('../api/userApi');
const meMock = getCurrentUser as jest.MockedFunction<typeof getCurrentUser>;
const loginMock = loginUser as jest.MockedFunction<typeof loginUser>;
const registerMock = registerUser as jest.MockedFunction<typeof registerUser>;
const logoutMock = logoutUser as jest.MockedFunction<typeof logoutUser>;

const user = { id: 7, username: 'player_one' };
const credentials = { username: 'player_one', password: 'fake-test-password' };

function renderAuth() {
  return renderHook(() => useUserAuth(), { wrapper: UserAuthProvider });
}

async function renderAnonymous() {
  meMock.mockResolvedValue(null);
  const view = renderAuth();
  await waitFor(() => expect(view.result.current.state).toEqual({ status: 'anonymous' }));
  return view;
}

test('starts as loading, then anonymous when there is no session', async () => {
  meMock.mockResolvedValue(null);
  const { result } = renderAuth();

  expect(result.current.state).toEqual({ status: 'loading' });
  await waitFor(() => expect(result.current.state).toEqual({ status: 'anonymous' }));
});

test('a session on the server means authenticated', async () => {
  meMock.mockResolvedValue(user);
  const { result } = renderAuth();

  await waitFor(() => expect(result.current.state).toEqual({ status: 'authenticated', user }));
});

test('a server failure gives the error state', async () => {
  meMock.mockRejectedValue(new Error('down'));
  const { result } = renderAuth();

  await waitFor(() => expect(result.current.state).toEqual({ status: 'error' }));
});

test('signIn logs the user in', async () => {
  const { result } = await renderAnonymous();
  loginMock.mockResolvedValue(user);

  await act(() => result.current.signIn(credentials));

  expect(loginMock).toHaveBeenCalledWith(credentials);
  expect(result.current.state).toEqual({ status: 'authenticated', user });
});

test('signUp registers and then logs in', async () => {
  const { result } = await renderAnonymous();
  registerMock.mockResolvedValue(user);
  loginMock.mockResolvedValue(user);

  await act(() => result.current.signUp(credentials));

  expect(registerMock).toHaveBeenCalledWith(credentials);
  expect(loginMock).toHaveBeenCalledWith(credentials);
  expect(result.current.state).toEqual({ status: 'authenticated', user });
});

test('a refused registration does not try to log in', async () => {
  const { result } = await renderAnonymous();
  registerMock.mockRejectedValue(new Error('Username already used'));

  await expect(result.current.signUp(credentials)).rejects.toThrow('Username already used');

  expect(loginMock).not.toHaveBeenCalled();
  expect(result.current.state).toEqual({ status: 'anonymous' });
});

test('signOut logs the user out', async () => {
  meMock.mockResolvedValue(user);
  logoutMock.mockResolvedValue();
  const { result } = renderAuth();
  await waitFor(() => expect(result.current.state.status).toBe('authenticated'));

  await act(() => result.current.signOut());

  expect(logoutMock).toHaveBeenCalled();
  expect(result.current.state).toEqual({ status: 'anonymous' });
});

test('using it outside the provider is an error', () => {
  jest.spyOn(console, 'error').mockImplementation(() => {});

  expect(() => renderHook(() => useUserAuth())).toThrow(
    'useUserAuth must be used inside UserAuthProvider',
  );
});
