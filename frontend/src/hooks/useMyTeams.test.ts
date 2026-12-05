import { act, renderHook, waitFor } from '@testing-library/react';
import { ApiError } from '../api/client';
import { getMyTeams } from '../api/teamsApi';
import { MyTeam } from '../types/teams';
import { SESSION_EXPIRED } from '../utils/messages';
import { useMyTeams } from './useMyTeams';

jest.mock('../api/teamsApi');
const getMyTeamsMock = getMyTeams as jest.MockedFunction<typeof getMyTeams>;

const wolves: MyTeam = {
  id: 3,
  name: 'Wolves',
  status: 'pending',
  game_ID: 1,
  game_name: 'Valorant',
  team_size: 5,
  role: 'captain',
};

test('loads, then holds the teams', async () => {
  getMyTeamsMock.mockResolvedValue([wolves]);
  const { result } = renderHook(() => useMyTeams());

  expect(result.current.state).toEqual({ status: 'loading' });
  await waitFor(() => expect(result.current.state).toEqual({ status: 'ready', teams: [wolves] }));
});

test('reload asks the server again', async () => {
  getMyTeamsMock.mockResolvedValueOnce([]).mockResolvedValueOnce([wolves]);
  const { result } = renderHook(() => useMyTeams());
  await waitFor(() => expect(result.current.state).toEqual({ status: 'ready', teams: [] }));

  act(() => result.current.reload());

  await waitFor(() => expect(result.current.state).toEqual({ status: 'ready', teams: [wolves] }));
  expect(getMyTeamsMock).toHaveBeenCalledTimes(2);
});

test.each([
  [new ApiError('Session expired', 401), SESSION_EXPIRED],
  [new ApiError('Server error', 500), 'Your teams could not be loaded.'],
  [new TypeError('Failed to fetch'), 'Your teams could not be loaded.'],
])('a failure (%s) becomes a readable message', async (failure, message) => {
  getMyTeamsMock.mockRejectedValue(failure);
  const { result } = renderHook(() => useMyTeams());

  await waitFor(() => expect(result.current.state).toEqual({ status: 'error', message }));
});
