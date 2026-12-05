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
          { id: 1, username: 'ana', role: 'captain', label: null },
          { id: 2, username: 'ben', role: 'player', label: null },
        ],
      }}
    />,
  );

  const items = screen.getAllByRole('listitem');
  expect(items).toHaveLength(2);
  expect(items[0]).toHaveTextContent('anacaptain');
  expect(items[1]).toHaveTextContent('benplayer');
});

test('shows the label the captain gave, with the username next to it', () => {
  render(
    <MemberList
      state={{
        status: 'ready',
        members: [{ id: 4, username: 'masternoob69', role: 'player', label: 'micha' }],
      }}
    />,
  );

  expect(screen.getByRole('listitem')).toHaveTextContent('micha (masternoob69)player');
});

test('without a label only the username shows', () => {
  render(
    <MemberList
      state={{
        status: 'ready',
        members: [{ id: 1, username: 'ana', role: 'captain', label: null }],
      }}
    />,
  );

  expect(screen.getByRole('listitem')).toHaveTextContent('anacaptain');
  expect(screen.queryByText(/\(ana\)/)).not.toBeInTheDocument();
});

test('a label is shown as plain text, never as HTML', () => {
  render(
    <MemberList
      state={{
        status: 'ready',
        members: [{ id: 5, username: 'zed', role: 'player', label: '<i>x</i>' }],
      }}
    />,
  );

  expect(screen.getByText(/<i>x<\/i>/)).toBeInTheDocument();
});

test('has an empty state', () => {
  render(<MemberList state={{ status: 'ready', members: [] }} />);

  expect(screen.getByText('This team has no players yet.')).toBeInTheDocument();
});

test('shows a username as plain text, never as HTML', () => {
  render(
    <MemberList
      state={{
        status: 'ready',
        members: [{ id: 3, username: '<b>x</b>', role: 'player', label: null }],
      }}
    />,
  );

  expect(screen.getByText('<b>x</b>')).toBeInTheDocument();
});
