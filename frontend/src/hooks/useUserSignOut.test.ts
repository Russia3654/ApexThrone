import { act, renderHook } from '@testing-library/react';
import { useUserAuth } from './useUserAuth';
import { useUserSignOut } from './useUserSignOut';

jest.mock('./useUserAuth');
const useUserAuthMock = useUserAuth as jest.MockedFunction<typeof useUserAuth>;

function renderSignOut(signOut: () => Promise<void>) {
  useUserAuthMock.mockReturnValue({
    state: { status: 'authenticated', user: { id: 7, username: 'player_one' } },
    signIn: jest.fn(),
    signUp: jest.fn(),
    signOut,
  });
  return renderHook(() => useUserSignOut());
}

test('signs out and stays busy while the page redirects', async () => {
  const signOut = jest.fn().mockResolvedValue(undefined);
  const { result } = renderSignOut(signOut);

  await act(() => result.current.handleSignOut());

  expect(signOut).toHaveBeenCalled();
  expect(result.current.busy).toBe(true);
  expect(result.current.failed).toBe(false);
});

test('a failure is reported and the button can be used again', async () => {
  const { result } = renderSignOut(jest.fn().mockRejectedValue(new Error('down')));

  await act(() => result.current.handleSignOut());

  expect(result.current.failed).toBe(true);
  expect(result.current.busy).toBe(false);
});
