import { renderHook, waitFor } from '@testing-library/react';
import { ApiError } from '../api/client';
import { getTeamMembers } from '../api/teamsApi';
import { SESSION_EXPIRED } from '../utils/messages';
import { useTeamMembers } from './useTeamMembers';

jest.mock('../api/teamsApi');
const getMembersMock = getTeamMembers as jest.MockedFunction<typeof getTeamMembers>;

const members = [
  { id: 1, username: 'ana', role: 'captain' as const, label: null },
  { id: 2, username: 'ben', role: 'player' as const, label: 'Ben' },
];

test('loads, then holds the members of the team', async () => {
  getMembersMock.mockResolvedValue(members);
  const { result } = renderHook(() => useTeamMembers(3));

  expect(result.current).toEqual({ status: 'loading' });
  await waitFor(() => expect(result.current).toEqual({ status: 'ready', members }));
  expect(getMembersMock).toHaveBeenCalledWith(3);
});

test.each([
  [new ApiError('Unauthorized', 401), SESSION_EXPIRED],
  [new ApiError('Not a member of this team', 403), 'You are not a member of this team.'],
  [new ApiError('Team not found', 404), 'This team no longer exists.'],
  [new ApiError('Server error', 500), 'The players could not be loaded.'],
  [new TypeError('Failed to fetch'), 'The players could not be loaded.'],
])('a failure (%s) becomes a readable message', async (failure, message) => {
  getMembersMock.mockRejectedValue(failure);
  const { result } = renderHook(() => useTeamMembers(3));

  await waitFor(() => expect(result.current).toEqual({ status: 'error', message }));
});
