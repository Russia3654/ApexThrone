import { renderHook, waitFor } from '@testing-library/react';
import { ApiError } from '../api/client';
import { getTournament } from '../api/tournamentsApi';
import { useTournament } from './useTournament';

jest.mock('../api/tournamentsApi');
const getTournamentMock = getTournament as jest.MockedFunction<typeof getTournament>;

const tournament = {
  id: 4,
  name: 'Spring Cup',
  game_ID: 1,
  game_name: 'Valorant',
  description: 'Open to all teams',
  start_date: '2031-01-01',
  max_teams: 8,
  registered_count: 2,
  teams: [{ id: 1, name: 'Wolves' }],
};

test('starts loading, then holds the tournament', async () => {
  getTournamentMock.mockResolvedValue(tournament);
  const { result } = renderHook(() => useTournament(4));

  expect(result.current).toEqual({ status: 'loading' });
  await waitFor(() => expect(result.current).toEqual({ status: 'ready', tournament }));
  expect(getTournamentMock).toHaveBeenCalledWith(4);
});

test('a hidden or unknown tournament says it is not available', async () => {
  getTournamentMock.mockRejectedValue(new ApiError('Tournament not found', 404));
  const { result } = renderHook(() => useTournament(9));

  await waitFor(() =>
    expect(result.current).toEqual({
      status: 'error',
      message: 'This tournament is not available.',
    }),
  );
});

test('an id the server refuses (400) says the same', async () => {
  getTournamentMock.mockRejectedValue(new ApiError('Invalid id', 400));
  const { result } = renderHook(() => useTournament(NaN));

  await waitFor(() =>
    expect(result.current).toEqual({
      status: 'error',
      message: 'This tournament is not available.',
    }),
  );
});

test('any other failure gives a readable error state', async () => {
  getTournamentMock.mockRejectedValue(new TypeError('Failed to fetch'));
  const { result } = renderHook(() => useTournament(4));

  await waitFor(() =>
    expect(result.current).toEqual({
      status: 'error',
      message: 'The tournament could not be loaded.',
    }),
  );
});

test('asks again when the id changes', async () => {
  getTournamentMock.mockResolvedValue(tournament);
  const { result, rerender } = renderHook(({ id }) => useTournament(id), {
    initialProps: { id: 4 },
  });
  await waitFor(() => expect(result.current.status).toBe('ready'));

  rerender({ id: 5 });

  await waitFor(() => expect(getTournamentMock).toHaveBeenCalledWith(5));
});
