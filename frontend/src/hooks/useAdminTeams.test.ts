import { act, renderHook, waitFor } from '@testing-library/react';
import { ApiError } from '../api/client';
import { getAdminTeams, setTeamStatus } from '../api/teamsApi';
import { AdminTeam } from '../types/teams';
import { SESSION_EXPIRED } from '../utils/messages';
import { useAdminTeams } from './useAdminTeams';

jest.mock('../api/teamsApi');
const listMock = getAdminTeams as jest.MockedFunction<typeof getAdminTeams>;
const decideMock = setTeamStatus as jest.MockedFunction<typeof setTeamStatus>;

const wolves: AdminTeam = {
  id: 3,
  name: 'Wolves',
  status: 'pending',
  game_name: 'Valorant',
  owner: 'player_one',
};
const approved: AdminTeam = { ...wolves, status: 'approved' };

async function renderReady() {
  listMock.mockResolvedValueOnce([wolves]);
  const view = renderHook(() => useAdminTeams());
  await waitFor(() => expect(view.result.current.state.status).toBe('ready'));
  return view;
}

test('loads, then holds every team', async () => {
  listMock.mockResolvedValue([wolves]);
  const { result } = renderHook(() => useAdminTeams());

  expect(result.current.state).toEqual({ status: 'loading' });
  await waitFor(() => expect(result.current.state).toEqual({ status: 'ready', teams: [wolves] }));
});

test.each([
  [new ApiError('Session expired', 401), SESSION_EXPIRED],
  [new TypeError('Failed to fetch'), 'The teams could not be loaded.'],
])('a list failure (%s) becomes a readable message', async (failure, message) => {
  listMock.mockRejectedValue(failure);
  const { result } = renderHook(() => useAdminTeams());

  await waitFor(() => expect(result.current.state).toEqual({ status: 'error', message }));
});

test('a decision is sent, then the list is loaded again', async () => {
  const { result } = await renderReady();
  decideMock.mockResolvedValue({ id: 3, name: 'Wolves', status: 'approved' });
  listMock.mockResolvedValueOnce([approved]);

  await act(() => result.current.decide(3, 'approved'));

  expect(decideMock).toHaveBeenCalledWith(3, 'approved');
  await waitFor(() => expect(result.current.state).toEqual({ status: 'ready', teams: [approved] }));
  expect(result.current.busyId).toBeNull();
  expect(result.current.actionError).toBeNull();
});

test.each([
  [new ApiError('Team not found', 404), 'Team not found'],
  [new ApiError('Session expired', 401), SESSION_EXPIRED],
  [new TypeError('Failed to fetch'), 'The server could not be reached.'],
])('a refused decision (%s) is shown and the list stays', async (failure, message) => {
  const { result } = await renderReady();
  decideMock.mockRejectedValue(failure);

  await act(() => result.current.decide(3, 'rejected'));

  expect(result.current.actionError).toBe(message);
  expect(result.current.busyId).toBeNull();
  expect(result.current.state).toEqual({ status: 'ready', teams: [wolves] });
  expect(listMock).toHaveBeenCalledTimes(1);
});
