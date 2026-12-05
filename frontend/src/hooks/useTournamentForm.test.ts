import { act, renderHook, waitFor } from '@testing-library/react';
import { ChangeEvent, FormEvent } from 'react';
import { createTournament, getAdminTournament, updateTournament } from '../api/adminTournamentsApi';
import { ApiError } from '../api/client';
import { getGames } from '../api/teamsApi';
import { SESSION_EXPIRED } from '../utils/messages';
import { useTournamentForm } from './useTournamentForm';

jest.mock('../api/adminTournamentsApi');
jest.mock('../api/teamsApi');
const getGamesMock = getGames as jest.MockedFunction<typeof getGames>;
const getTournamentMock = getAdminTournament as jest.MockedFunction<typeof getAdminTournament>;
const createMock = createTournament as jest.MockedFunction<typeof createTournament>;
const updateMock = updateTournament as jest.MockedFunction<typeof updateTournament>;

const games = [
  { id: 1, name: 'Valorant', team_size: 5 },
  { id: 2, name: 'Fortnite', team_size: 4 },
];
const stored = {
  id: 5,
  name: 'Spring Cup',
  game_ID: 2,
  description: 'Open to all teams',
  start_date: '2031-01-05',
  max_teams: 8,
  status: 'published' as const,
};
const submitEvent = { preventDefault: jest.fn() } as unknown as FormEvent<HTMLFormElement>;

type Form = { current: ReturnType<typeof useTournamentForm> };

function type(form: Form, name: string, value: string) {
  act(() => {
    form.current.handleChange({ target: { name, value } } as ChangeEvent<HTMLInputElement>);
  });
}

async function submit(form: Form) {
  await act(async () => {
    await form.current.handleSubmit(submitEvent);
  });
}

beforeEach(() => {
  jest.resetAllMocks();
  getGamesMock.mockResolvedValue(games);
});

test('a new tournament loads the games and selects the first one', async () => {
  const { result } = renderHook(() => useTournamentForm(null, jest.fn()));

  expect(result.current.load).toEqual({ status: 'loading' });
  await waitFor(() => expect(result.current.load.status).toBe('ready'));
  expect(result.current.load).toEqual({
    status: 'ready',
    gameOptions: [
      { value: '1', label: 'Valorant' },
      { value: '2', label: 'Fortnite' },
    ],
  });
  expect(result.current.values.game_ID).toBe('1');
  expect(getTournamentMock).not.toHaveBeenCalled();
});

test('creating sends the typed values as numbers and calls onSaved', async () => {
  createMock.mockResolvedValue({ ...stored, id: 9 });
  const onSaved = jest.fn();
  const { result } = renderHook(() => useTournamentForm(null, onSaved));
  await waitFor(() => expect(result.current.load.status).toBe('ready'));

  type(result, 'name', 'Spring Cup');
  type(result, 'start_date', '2031-01-01');
  await submit(result);

  expect(createMock).toHaveBeenCalledWith({
    name: 'Spring Cup',
    game_ID: 1,
    description: '',
    start_date: '2031-01-01',
    max_teams: 8,
    status: 'draft',
  });
  expect(onSaved).toHaveBeenCalledTimes(1);
});

test('an incomplete form shows the problem and sends nothing', async () => {
  const onSaved = jest.fn();
  const { result } = renderHook(() => useTournamentForm(null, onSaved));
  await waitFor(() => expect(result.current.load.status).toBe('ready'));

  await submit(result);

  expect(result.current.error).toBe('Name: 3 to 100 characters.');
  expect(createMock).not.toHaveBeenCalled();
  expect(onSaved).not.toHaveBeenCalled();
});

test('editing fills the form from the stored tournament and updates it', async () => {
  getTournamentMock.mockResolvedValue(stored);
  updateMock.mockResolvedValue(stored);
  const onSaved = jest.fn();
  const { result } = renderHook(() => useTournamentForm(5, onSaved));
  await waitFor(() => expect(result.current.load.status).toBe('ready'));

  expect(getTournamentMock).toHaveBeenCalledWith(5);
  expect(result.current.values).toEqual({
    name: 'Spring Cup',
    game_ID: '2',
    description: 'Open to all teams',
    start_date: '2031-01-05',
    max_teams: '8',
    status: 'published',
  });

  type(result, 'max_teams', '16');
  await submit(result);

  expect(updateMock).toHaveBeenCalledWith(5, { ...stored, id: undefined, max_teams: 16 });
  expect(createMock).not.toHaveBeenCalled();
  expect(onSaved).toHaveBeenCalledTimes(1);
});

test('shows the reason the server gave when it refuses the change', async () => {
  getTournamentMock.mockResolvedValue(stored);
  updateMock.mockRejectedValue(new ApiError('Fewer places than registered teams', 409));
  const onSaved = jest.fn();
  const { result } = renderHook(() => useTournamentForm(5, onSaved));
  await waitFor(() => expect(result.current.load.status).toBe('ready'));

  await submit(result);

  expect(result.current.error).toBe('Fewer places than registered teams');
  expect(result.current.saving).toBe(false);
  expect(onSaved).not.toHaveBeenCalled();
});

test('shows a readable message when the server cannot be reached', async () => {
  createMock.mockRejectedValue(new TypeError('Failed to fetch'));
  const { result } = renderHook(() => useTournamentForm(null, jest.fn()));
  await waitFor(() => expect(result.current.load.status).toBe('ready'));
  type(result, 'name', 'Spring Cup');
  type(result, 'start_date', '2031-01-01');

  await submit(result);

  expect(result.current.error).toBe('The server could not be reached.');
  expect(result.current.saving).toBe(false);
});

test('a failure to load the games gives a readable error state', async () => {
  getGamesMock.mockRejectedValue(new TypeError('Failed to fetch'));
  const { result } = renderHook(() => useTournamentForm(null, jest.fn()));

  await waitFor(() =>
    expect(result.current.load).toEqual({
      status: 'error',
      message: 'The form could not be loaded.',
    }),
  );
});

test('an unknown tournament says it was not found', async () => {
  getTournamentMock.mockRejectedValue(new ApiError('Tournament not found', 404));
  const { result } = renderHook(() => useTournamentForm(99, jest.fn()));

  await waitFor(() =>
    expect(result.current.load).toEqual({ status: 'error', message: 'Tournament not found.' }),
  );
});

test('an expired session tells the admin to sign in again', async () => {
  getTournamentMock.mockRejectedValue(new ApiError('Unauthorized', 401));
  const { result } = renderHook(() => useTournamentForm(5, jest.fn()));

  await waitFor(() =>
    expect(result.current.load).toEqual({ status: 'error', message: SESSION_EXPIRED }),
  );
});
