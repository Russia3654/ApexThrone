import { renderHook } from '@testing-library/react';
import { mockAdmin } from '../mock/adminMock';
import { AuthState, UserAuthState } from '../types/auth';
import { useAccountLink } from './useAccountLink';
import { useAuth } from './useAuth';
import { useUserAuth } from './useUserAuth';

jest.mock('./useAuth');
jest.mock('./useUserAuth');
const useAuthMock = useAuth as jest.MockedFunction<typeof useAuth>;
const useUserAuthMock = useUserAuth as jest.MockedFunction<typeof useUserAuth>;

const admin: AuthState = { status: 'authenticated', admin: mockAdmin };
const player: UserAuthState = { status: 'authenticated', user: { id: 7, username: 'player_one' } };
const nobody = { status: 'anonymous' } as const;

function linkFor(adminState: AuthState, userState: UserAuthState) {
  useAuthMock.mockReturnValue({ state: adminState, signIn: jest.fn(), signOut: jest.fn() });
  useUserAuthMock.mockReturnValue({
    state: userState,
    signIn: jest.fn(),
    signUp: jest.fn(),
    signOut: jest.fn(),
  });
  return renderHook(() => useAccountLink()).result.current;
}

test('a logged-in admin gets the admin Dashboard link', () => {
  expect(linkFor(admin, nobody)).toEqual({ to: '/admin', label: 'Dashboard' });
});

test('a logged-in team user gets their own Dashboard link', () => {
  expect(linkFor(nobody, player)).toEqual({ to: '/dashboard', label: 'Dashboard' });
});

test('with both sessions the admin link wins', () => {
  expect(linkFor(admin, player)).toEqual({ to: '/admin', label: 'Dashboard' });
});

test.each<'anonymous' | 'loading' | 'error'>(['anonymous', 'loading', 'error'])(
  'everyone else gets Sign in (%s)',
  (status) => {
    expect(linkFor({ status }, { status })).toEqual({ to: '/login', label: 'Sign in' });
  },
);
