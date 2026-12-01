import { act, renderHook } from '@testing-library/react';
import { ChangeEvent, FormEvent } from 'react';
import { ApiError } from '../api/client';
import { useUserAuth } from './useUserAuth';
import { useUserForm } from './useUserForm';

jest.mock('./useUserAuth');
const useUserAuthMock = useUserAuth as jest.MockedFunction<typeof useUserAuth>;

const signIn = jest.fn();
const signUp = jest.fn();

beforeEach(() => {
  signIn.mockResolvedValue(undefined);
  signUp.mockResolvedValue(undefined);
  useUserAuthMock.mockReturnValue({
    state: { status: 'anonymous' },
    signIn,
    signUp,
    signOut: jest.fn(),
  });
});

async function submit(mode: 'login' | 'register', username: string, password: string) {
  const { result } = renderHook(() => useUserForm(mode));
  act(() => {
    result.current.handleChange({
      target: { name: 'username', value: username },
    } as ChangeEvent<HTMLInputElement>);
    result.current.handleChange({
      target: { name: 'password', value: password },
    } as ChangeEvent<HTMLInputElement>);
  });
  await act(() =>
    result.current.handleSubmit({
      preventDefault: jest.fn(),
    } as unknown as FormEvent<HTMLFormElement>),
  );
  return result;
}

test.each([
  ['ab', 'long-enough', 'Username: 3 to 30 letters, numbers or underscores.'],
  ['bad name', 'long-enough', 'Username: 3 to 30 letters, numbers or underscores.'],
  ['a'.repeat(31), 'long-enough', 'Username: 3 to 30 letters, numbers or underscores.'],
  ['player_one', 'short', 'Password: 8 to 72 characters.'],
  ['player_one', 'a'.repeat(73), 'Password: 8 to 72 characters.'],
])('register refuses %s without calling the server', async (username, password, message) => {
  const result = await submit('register', username, password);

  expect(result.current.error).toBe(message);
  expect(signUp).not.toHaveBeenCalled();
});

test('a valid registration calls signUp, not signIn', async () => {
  const result = await submit('register', 'player_one', 'long-enough');

  expect(signUp).toHaveBeenCalledWith({ username: 'player_one', password: 'long-enough' });
  expect(signIn).not.toHaveBeenCalled();
  expect(result.current.error).toBeNull();
});

test('login asks for both fields', async () => {
  const result = await submit('login', 'player_one', '');

  expect(result.current.error).toBe('Enter your username and password.');
  expect(signIn).not.toHaveBeenCalled();
});

test('login leaves the length rules to the server', async () => {
  await submit('login', 'ab', 'short');

  expect(signIn).toHaveBeenCalledWith({ username: 'ab', password: 'short' });
});

test('a server refusal is shown and the form can be sent again', async () => {
  signUp.mockRejectedValue(new ApiError('Username already used', 409));

  const result = await submit('register', 'player_one', 'long-enough');

  expect(result.current.error).toBe('Username already used');
  expect(result.current.submitting).toBe(false);
});

test('a network failure gets a readable message', async () => {
  signIn.mockRejectedValue(new TypeError('Failed to fetch'));

  const result = await submit('login', 'player_one', 'long-enough');

  expect(result.current.error).toBe('The server could not be reached.');
});
