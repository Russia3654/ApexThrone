import { renderHook, waitFor } from '@testing-library/react';
import { getGames } from '../api/teamsApi';
import { useGames } from './useGames';

jest.mock('../api/teamsApi');
const getGamesMock = getGames as jest.MockedFunction<typeof getGames>;

const games = [
  { id: 1, name: 'Valorant', team_size: 5 },
  { id: 2, name: 'Fortnite', team_size: 4 },
];

test('starts loading, then holds the games', async () => {
  getGamesMock.mockResolvedValue(games);
  const { result } = renderHook(() => useGames());

  expect(result.current).toEqual({ status: 'loading' });
  await waitFor(() => expect(result.current).toEqual({ status: 'ready', games }));
});

test('a failure gives a readable error state', async () => {
  getGamesMock.mockRejectedValue(new TypeError('Failed to fetch'));
  const { result } = renderHook(() => useGames());

  await waitFor(() =>
    expect(result.current).toEqual({
      status: 'error',
      message: 'The games could not be loaded.',
    }),
  );
});

test('an answer that arrives after the page was left changes nothing', async () => {
  let finish: (value: typeof games) => void = () => undefined;
  getGamesMock.mockReturnValue(new Promise((resolve) => (finish = resolve)));
  const { result, unmount } = renderHook(() => useGames());

  unmount();
  finish(games);

  expect(result.current).toEqual({ status: 'loading' });
});
