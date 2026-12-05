import { renderHook, waitFor } from '@testing-library/react';
import { listAdminTournaments } from '../api/adminTournamentsApi';
import { ApiError } from '../api/client';
import { SESSION_EXPIRED } from '../utils/messages';
import { useAdminTournaments } from './useAdminTournaments';

jest.mock('../api/adminTournamentsApi');
const listMock = listAdminTournaments as jest.MockedFunction<typeof listAdminTournaments>;

const tournaments = [
  {
    id: 1,
    name: 'Spring Cup',
    game_name: 'Valorant',
    start_date: '2031-01-01',
    max_teams: 8,
    status: 'draft' as const,
    registered_count: 0,
  },
];

test('starts loading, then holds the tournaments', async () => {
  listMock.mockResolvedValue(tournaments);
  const { result } = renderHook(() => useAdminTournaments());

  expect(result.current).toEqual({ status: 'loading' });
  await waitFor(() => expect(result.current).toEqual({ status: 'ready', tournaments }));
});

test('an empty list is a normal ready state', async () => {
  listMock.mockResolvedValue([]);
  const { result } = renderHook(() => useAdminTournaments());

  await waitFor(() => expect(result.current).toEqual({ status: 'ready', tournaments: [] }));
});

test('a failure gives a readable error state', async () => {
  listMock.mockRejectedValue(new TypeError('Failed to fetch'));
  const { result } = renderHook(() => useAdminTournaments());

  await waitFor(() =>
    expect(result.current).toEqual({
      status: 'error',
      message: 'The tournaments could not be loaded.',
    }),
  );
});

test('an expired session tells the admin to sign in again', async () => {
  listMock.mockRejectedValue(new ApiError('Unauthorized', 401));
  const { result } = renderHook(() => useAdminTournaments());

  await waitFor(() =>
    expect(result.current).toEqual({ status: 'error', message: SESSION_EXPIRED }),
  );
});

test('an answer that arrives after the page was left changes nothing', async () => {
  let finish: (value: typeof tournaments) => void = () => undefined;
  listMock.mockReturnValue(new Promise((resolve) => (finish = resolve)));
  const { result, unmount } = renderHook(() => useAdminTournaments());

  unmount();
  finish(tournaments);

  expect(result.current).toEqual({ status: 'loading' });
});
