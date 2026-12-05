import { ReactNode } from 'react';
import { render, screen } from '@testing-library/react';
import PublicFooter from './PublicFooter';

jest.mock('react-router-dom', () => {
  const { createElement } = jest.requireActual('react');
  return {
    Link: ({ to, children, className }: { to: string; children: ReactNode; className?: string }) =>
      createElement('a', { href: to, className }, children),
  };
});

test('lists the links it is given and the account links', () => {
  render(<PublicFooter links={[{ to: '/tournaments', label: 'Tournaments' }]} />);

  expect(screen.getByRole('link', { name: 'Tournaments' })).toHaveAttribute('href', '/tournaments');
  expect(screen.getByRole('link', { name: 'Sign in' })).toHaveAttribute('href', '/login');
  expect(screen.getByRole('link', { name: 'Create an account' })).toHaveAttribute(
    'href',
    '/register',
  );
});

test('credits the photos and the game art', () => {
  render(<PublicFooter links={[]} />);

  expect(screen.getByText(/Photos: Unsplash/)).toHaveTextContent(
    'Game art © Riot Games, Epic Games, Valve',
  );
});

test('has no link to the admin area', () => {
  render(<PublicFooter links={[]} />);

  expect(screen.queryByRole('link', { name: /admin/i })).not.toBeInTheDocument();
});
