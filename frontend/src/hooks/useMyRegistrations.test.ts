import { renderHook, waitFor } from '@testing-library/react';
import { ApiError } from '../api/client';
import { getMyRegistrations } from '../api/tournamentsApi';
import { MyRegistration } from '../types/tournaments';
import { SESSION_EXPIRED } from '../utils/messages';
import { useMyRegistrations } from './useMyRegistrations';

jest.mock('../api/tournamentsApi');
const getMock = getMyRegistrations as jest.MockedFunction<typeof getMyRegistrations>;

const row: MyRegistration = {
  tournament_id: 1,
  tournament_name: 'Spring Cup',
  game_name: 'Valorant',
  start_date: '2031-01-01',
  team_id: 3,
  team_name: 'Wolves',
};

test('loads, then holds the registrations', async () => {
  getMock.mockResolvedValue([row]);
  const { result } = renderHook(() => useMyRegistrations());

  expect(result.current).toEqual({ status: 'loading' });
  await waitFor(() => expect(result.current).toEqual({ status: 'ready', registrations: [row] }));
});

test.each([
  [new ApiError('Session expired', 401), SESSION_EXPIRED],
  [new ApiError('Server error', 500), 'Your tournaments could not be loaded.'],
  [new TypeError('Failed to fetch'), 'Your tournaments could not be loaded.'],
])('a failure (%s) becomes a readable message', async (failure, message) => {
  getMock.mockRejectedValue(failure);
  const { result } = renderHook(() => useMyRegistrations());

  await waitFor(() => expect(result.current).toEqual({ status: 'error', message }));
});
