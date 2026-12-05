import { renderHook, waitFor } from '@testing-library/react';
import { getTournaments } from '../api/tournamentsApi';
import { useTournaments } from './useTournaments';

jest.mock('../api/tournamentsApi');
const getTournamentsMock = getTournaments as jest.MockedFunction<typeof getTournaments>;

const tournaments = [
  {
    id: 1,
    name: 'Spring Cup',
    game_name: 'Valorant',
    start_date: '2031-01-01',
    max_teams: 8,
    registered_count: 2,
  },
];

test('starts loading, then holds the tournaments', async () => {
  getTournamentsMock.mockResolvedValue(tournaments);
  const { result } = renderHook(() => useTournaments());

  expect(result.current).toEqual({ status: 'loading' });
  await waitFor(() => expect(result.current).toEqual({ status: 'ready', tournaments }));
});

test('an empty list is a normal ready state', async () => {
  getTournamentsMock.mockResolvedValue([]);
  const { result } = renderHook(() => useTournaments());

  await waitFor(() => expect(result.current).toEqual({ status: 'ready', tournaments: [] }));
});

test('a failure gives a readable error state', async () => {
  getTournamentsMock.mockRejectedValue(new TypeError('Failed to fetch'));
  const { result } = renderHook(() => useTournaments());

  await waitFor(() =>
    expect(result.current).toEqual({
      status: 'error',
      message: 'The tournaments could not be loaded.',
    }),
  );
});

test('an answer that arrives after the page was left changes nothing', async () => {
  let finish: (value: typeof tournaments) => void = () => undefined;
  getTournamentsMock.mockReturnValue(new Promise((resolve) => (finish = resolve)));
  const { result, unmount } = renderHook(() => useTournaments());

  unmount();
  finish(tournaments);

  expect(result.current).toEqual({ status: 'loading' });
});
