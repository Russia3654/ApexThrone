import { act, renderHook, waitFor } from '@testing-library/react';
import { ChangeEvent, FormEvent } from 'react';
import { ApiError } from '../api/client';
import { createTeam, getGames } from '../api/teamsApi';
import { useTeamForm } from './useTeamForm';

jest.mock('../api/teamsApi');
const getGamesMock = getGames as jest.MockedFunction<typeof getGames>;
const createTeamMock = createTeam as jest.MockedFunction<typeof createTeam>;

const games = [
  { id: 2, name: 'Fortnite', team_size: 4 },
  { id: 1, name: 'Valorant', team_size: 5 },
];
const onCreated = jest.fn();

async function renderReady() {
  getGamesMock.mockResolvedValue(games);
  const view = renderHook(() => useTeamForm(onCreated));
  await waitFor(() => expect(view.result.current.load.status).toBe('ready'));
  return view;
}

type View = Awaited<ReturnType<typeof renderReady>>;

function fill({ result }: View, name: string, value: string) {
  act(() => {
    result.current.handleChange({ target: { name, value } } as ChangeEvent<HTMLInputElement>);
  });
}

async function submit({ result }: View) {
  await act(() =>
    result.current.handleSubmit({
      preventDefault: jest.fn(),
    } as unknown as FormEvent<HTMLFormElement>),
  );
}

test('offers the games with their team size and picks the first', async () => {
  const view = await renderReady();

  expect(view.result.current.load).toEqual({
    status: 'ready',
    gameOptions: [
      { value: '2', label: 'Fortnite (4 players)' },
      { value: '1', label: 'Valorant (5 players)' },
    ],
  });
  expect(view.result.current.values).toEqual({ name: '', game_ID: '2' });
});

test('a games failure gives the error state', async () => {
  getGamesMock.mockRejectedValue(new TypeError('Failed to fetch'));
  const { result } = renderHook(() => useTeamForm(onCreated));

  await waitFor(() =>
    expect(result.current.load).toEqual({
      status: 'error',
      message: 'The games could not be loaded.',
    }),
  );
});

test.each(['', 'ab', '   ab   ', 'a'.repeat(51)])(
  'the name "%s" is refused without calling the server',
  async (name) => {
    const view = await renderReady();
    fill(view, 'name', name);

    await submit(view);

    expect(view.result.current.error).toBe('Team name: 3 to 50 characters.');
    expect(createTeamMock).not.toHaveBeenCalled();
  },
);

test('sends the trimmed name and the game as a number, then reports and clears', async () => {
  const view = await renderReady();
  createTeamMock.mockResolvedValue({ id: 3, name: 'Wolves', game_ID: 1, status: 'pending' });
  fill(view, 'name', '  Wolves  ');
  fill(view, 'game_ID', '1');

  await submit(view);

  expect(createTeamMock).toHaveBeenCalledWith({ name: 'Wolves', game_ID: 1 });
  expect(onCreated).toHaveBeenCalledTimes(1);
  expect(view.result.current.values).toEqual({ name: '', game_ID: '1' });
  expect(view.result.current.saving).toBe(false);
  expect(view.result.current.error).toBeNull();
});

test('a used name shows the server message and keeps what was typed', async () => {
  const view = await renderReady();
  createTeamMock.mockRejectedValue(new ApiError('Team name already used', 409));
  fill(view, 'name', 'Wolves');

  await submit(view);

  expect(view.result.current.error).toBe('Team name already used');
  expect(view.result.current.values.name).toBe('Wolves');
  expect(view.result.current.saving).toBe(false);
  expect(onCreated).not.toHaveBeenCalled();
});
