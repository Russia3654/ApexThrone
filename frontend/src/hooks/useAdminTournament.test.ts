import { renderHook, waitFor } from '@testing-library/react';
import { getAdminTournament } from '../api/adminTournamentsApi';
import { ApiError } from '../api/client';
import { SESSION_EXPIRED } from '../utils/messages';
import { useAdminTournament } from './useAdminTournament';

jest.mock('../api/adminTournamentsApi');
const getMock = getAdminTournament as jest.MockedFunction<typeof getAdminTournament>;

const tournament = {
  id: 5,
  name: 'Spring Cup',
  game_ID: 2,
  description: 'Open to all teams',
  start_date: '2031-01-05',
  max_teams: 8,
  status: 'draft' as const,
};

test('starts loading, then holds the tournament', async () => {
  getMock.mockResolvedValue(tournament);
  const { result } = renderHook(() => useAdminTournament(5));

  expect(result.current).toEqual({ status: 'loading' });
  await waitFor(() => expect(result.current).toEqual({ status: 'ready', tournament }));
  expect(getMock).toHaveBeenCalledWith(5);
});

test('an unknown or invalid id says the tournament was not found', async () => {
  getMock.mockRejectedValue(new ApiError('Tournament not found', 404));
  const { result } = renderHook(() => useAdminTournament(99));

  await waitFor(() =>
    expect(result.current).toEqual({ status: 'error', message: 'Tournament not found.' }),
  );
});

test('an expired session tells the admin to sign in again', async () => {
  getMock.mockRejectedValue(new ApiError('Unauthorized', 401));
  const { result } = renderHook(() => useAdminTournament(5));

  await waitFor(() =>
    expect(result.current).toEqual({ status: 'error', message: SESSION_EXPIRED }),
  );
});

test('any other failure gives a readable error state', async () => {
  getMock.mockRejectedValue(new TypeError('Failed to fetch'));
  const { result } = renderHook(() => useAdminTournament(5));

  await waitFor(() =>
    expect(result.current).toEqual({
      status: 'error',
      message: 'The tournament could not be loaded.',
    }),
  );
});

test('asks again when the id changes', async () => {
  getMock.mockResolvedValue(tournament);
  const { result, rerender } = renderHook(({ id }) => useAdminTournament(id), {
    initialProps: { id: 5 },
  });
  await waitFor(() => expect(result.current.status).toBe('ready'));

  rerender({ id: 6 });

  await waitFor(() => expect(getMock).toHaveBeenCalledWith(6));
});
