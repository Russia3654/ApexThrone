import { ReactNode } from 'react';
import { render, screen } from '@testing-library/react';
import { useUserAuth } from '../../hooks/useUserAuth';
import Login from './Login';

// react-router-dom v6 cannot load in this Jest version, so it is replaced by a
// small fake: Navigate prints where it would go, Link is a plain anchor.
let mockSearch = '';
jest.mock('react-router-dom', () => {
  const { createElement } = jest.requireActual('react');
  return {
    Navigate: ({ to }: { to: string }) => createElement('p', null, `navigate to ${to}`),
    useSearchParams: () => [new URLSearchParams(mockSearch)],
    Link: ({ to, children, className }: { to: string; children: ReactNode; className?: string }) =>
      createElement('a', { href: to, className }, children),
  };
});
jest.mock('../../hooks/useUserAuth');

const TOKEN = 'b'.repeat(64);
const mockedAuth = useUserAuth as jest.Mock;

function show(search: string, status: 'authenticated' | 'anonymous') {
  mockSearch = search;
  mockedAuth.mockReturnValue({
    state: status === 'authenticated' ? { status, user: { id: 1, username: 'alex' } } : { status },
    signIn: jest.fn(),
    signUp: jest.fn(),
  });
  render(<Login />);
}

test('a signed-in user with an invitation in next goes to the invitation', () => {
  show(`?next=/invite/${TOKEN}`, 'authenticated');

  expect(screen.getByText(`navigate to /invite/${TOKEN}`)).toBeInTheDocument();
});

test('a next that is not an invitation goes to the dashboard', () => {
  show('?next=https://evil.example', 'authenticated');

  expect(screen.getByText('navigate to /dashboard')).toBeInTheDocument();
});

test('without next a signed-in user goes to the dashboard', () => {
  show('', 'authenticated');

  expect(screen.getByText('navigate to /dashboard')).toBeInTheDocument();
});

test('the create-account link keeps the invitation', () => {
  show(`?next=/invite/${TOKEN}`, 'anonymous');

  expect(screen.getByRole('link', { name: 'No account yet? Create one' })).toHaveAttribute(
    'href',
    `/register?next=%2Finvite%2F${TOKEN}`,
  );
});

test('the user sign in page does not link to the admin sign in', () => {
  show('', 'anonymous');

  expect(screen.queryByRole('link', { name: /admin/i })).not.toBeInTheDocument();
});
