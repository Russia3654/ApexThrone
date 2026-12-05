import { fireEvent, render, screen } from '@testing-library/react';
import { ReactNode } from 'react';
import { AdminTeam } from '../../../types/teams';
import PendingTeams from './PendingTeams';

jest.mock('react-router-dom', () => {
  const { createElement } = jest.requireActual('react');
  return {
    Link: ({ to, children, className }: { to: string; children: ReactNode; className?: string }) =>
      createElement('a', { href: to, className }, children),
  };
});

const team = (id: number, status: AdminTeam['status']): AdminTeam => ({
  id,
  name: `Team ${id}`,
  status,
  game_name: 'Valorant',
  owner: 'player_one',
});

test('lists only the pending teams', () => {
  render(
    <PendingTeams
      state={{ status: 'ready', teams: [team(1, 'pending'), team(2, 'approved')] }}
      busyId={null}
      onDecide={jest.fn()}
    />,
  );

  expect(screen.getByRole('rowheader', { name: 'Team 1' })).toBeInTheDocument();
  expect(screen.queryByRole('rowheader', { name: 'Team 2' })).not.toBeInTheDocument();
});

test('shows at most 5 pending teams', () => {
  const teams = [1, 2, 3, 4, 5, 6, 7].map((id) => team(id, 'pending'));
  render(<PendingTeams state={{ status: 'ready', teams }} busyId={null} onDecide={jest.fn()} />);

  expect(screen.getAllByRole('rowheader')).toHaveLength(5);
});

test('says so when nothing waits', () => {
  render(
    <PendingTeams
      state={{ status: 'ready', teams: [team(1, 'approved')] }}
      busyId={null}
      onDecide={jest.fn()}
    />,
  );

  expect(screen.getByText('All caught up')).toBeInTheDocument();
});

test('approving passes the decision up', () => {
  const onDecide = jest.fn();
  render(
    <PendingTeams
      state={{ status: 'ready', teams: [team(1, 'pending')] }}
      busyId={null}
      onDecide={onDecide}
    />,
  );

  fireEvent.click(screen.getByRole('button', { name: 'Approve Team 1' }));

  expect(onDecide).toHaveBeenCalledWith(1, 'approved');
});
