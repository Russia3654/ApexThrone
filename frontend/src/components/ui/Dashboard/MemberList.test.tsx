import { render, screen } from '@testing-library/react';
import MemberList from './MemberList';

test('says that the players are loading', () => {
  render(<MemberList state={{ status: 'loading' }} />);

  expect(screen.getByRole('status')).toHaveTextContent('Loading the players...');
});

test('announces an error', () => {
  render(<MemberList state={{ status: 'error', message: 'The players could not be loaded.' }} />);

  expect(screen.getByRole('alert')).toHaveTextContent('The players could not be loaded.');
});

test('lists each player with the role', () => {
  render(
    <MemberList
      state={{
        status: 'ready',
        members: [
          { id: 1, username: 'ana', role: 'captain' },
          { id: 2, username: 'ben', role: 'player' },
        ],
      }}
    />,
  );

  const items = screen.getAllByRole('listitem');
  expect(items).toHaveLength(2);
  expect(items[0]).toHaveTextContent('anacaptain');
  expect(items[1]).toHaveTextContent('benplayer');
});

test('has an empty state', () => {
  render(<MemberList state={{ status: 'ready', members: [] }} />);

  expect(screen.getByText('This team has no players yet.')).toBeInTheDocument();
});

test('shows a username as plain text, never as HTML', () => {
  render(
    <MemberList
      state={{ status: 'ready', members: [{ id: 3, username: '<b>x</b>', role: 'player' }] }}
    />,
  );

  expect(screen.getByText('<b>x</b>')).toBeInTheDocument();
});
