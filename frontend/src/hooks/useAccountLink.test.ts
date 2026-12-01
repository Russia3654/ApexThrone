import { renderHook } from '@testing-library/react';
import { mockAdmin } from '../mock/adminMock';
import { AuthState } from '../types/auth';
import { useAccountLink } from './useAccountLink';
import { useAuth } from './useAuth';

jest.mock('./useAuth');
const useAuthMock = useAuth as jest.MockedFunction<typeof useAuth>;

function linkFor(state: AuthState) {
  useAuthMock.mockReturnValue({ state, signIn: jest.fn(), signOut: jest.fn() });
  return renderHook(() => useAccountLink()).result.current;
}

test('a logged-in admin gets the Dashboard link', () => {
  expect(linkFor({ status: 'authenticated', admin: mockAdmin })).toEqual({
    to: '/admin',
    label: 'Dashboard',
  });
});

test.each<AuthState>([{ status: 'anonymous' }, { status: 'loading' }, { status: 'error' }])(
  'everyone else gets Sign in (%o)',
  (state) => {
    expect(linkFor(state)).toEqual({ to: '/admin/login', label: 'Sign in' });
  },
);
