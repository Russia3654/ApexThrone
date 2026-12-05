import { render, screen } from '@testing-library/react';
import { MyTeam } from '../../../types/teams';
import TeamList from './TeamList';

const wolves: MyTeam = {
  id: 3,
  name: 'Wolves',
  status: 'pending',
  game_ID: 1,
  game_name: 'Valorant',
  team_size: 5,
  role: 'captain',
};

test('says that it is loading', () => {
  render(<TeamList state={{ status: 'loading' }} />);

  expect(screen.getByRole('status')).toHaveTextContent('Loading your teams...');
});

test('announces an error', () => {
  render(<TeamList state={{ status: 'error', message: 'Your teams could not be loaded.' }} />);

  expect(screen.getByRole('alert')).toHaveTextContent('Your teams could not be loaded.');
});

test('has an empty state', () => {
  render(<TeamList state={{ status: 'ready', teams: [] }} />);

  expect(
    screen.getByText(
      'You are not in a team yet. Create one, or ask your captain for an invite link.',
    ),
  ).toBeInTheDocument();
});

test('shows each team with its game, role and status', () => {
  const lions: MyTeam = { ...wolves, id: 4, name: 'Lions', status: 'approved', role: 'player' };
  render(<TeamList state={{ status: 'ready', teams: [wolves, lions] }} />);

  expect(screen.getAllByRole('listitem')).toHaveLength(2);
  expect(screen.getByRole('heading', { name: 'Wolves' })).toBeInTheDocument();
  expect(screen.getByText('Valorant, 5 players, you are captain')).toBeInTheDocument();
  expect(screen.getByText('Waiting for admin approval')).toBeInTheDocument();
  expect(screen.getByText('Valorant, 5 players, you are player')).toBeInTheDocument();
  expect(screen.getByText('Approved')).toBeInTheDocument();
});
