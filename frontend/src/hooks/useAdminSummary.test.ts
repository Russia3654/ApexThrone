import { renderHook, waitFor } from '@testing-library/react';
import { getAdminTeams } from '../api/teamsApi';
import { AdminTeam } from '../types/teams';
import { useAdminSummary } from './useAdminSummary';

jest.mock('../api/teamsApi');
const listMock = getAdminTeams as jest.MockedFunction<typeof getAdminTeams>;

const team = (id: number, status: AdminTeam['status']): AdminTeam => ({
  id,
  name: `Team ${id}`,
  status,
  game_name: 'Valorant',
  owner: 'player_one',
});

test('starts loading', () => {
  listMock.mockReturnValue(new Promise(() => undefined));
  const { result } = renderHook(() => useAdminSummary());

  expect(result.current).toEqual({ status: 'loading' });
});

test('counts the pending teams and all teams', async () => {
  listMock.mockResolvedValue([team(1, 'pending'), team(2, 'approved'), team(3, 'pending')]);
  const { result } = renderHook(() => useAdminSummary());

  await waitFor(() => expect(result.current).toEqual({ status: 'ready', pending: 2, total: 3 }));
});

test('no teams gives zero and zero', async () => {
  listMock.mockResolvedValue([]);
  const { result } = renderHook(() => useAdminSummary());

  await waitFor(() => expect(result.current).toEqual({ status: 'ready', pending: 0, total: 0 }));
});

test('a failure passes the error state through', async () => {
  listMock.mockRejectedValue(new TypeError('Failed to fetch'));
  const { result } = renderHook(() => useAdminSummary());

  await waitFor(() =>
    expect(result.current).toEqual({
      status: 'error',
      message: 'The teams could not be loaded.',
    }),
  );
});
