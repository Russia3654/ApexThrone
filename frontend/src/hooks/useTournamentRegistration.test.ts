import { act, renderHook } from '@testing-library/react';
import { ChangeEvent, FormEvent } from 'react';
import { ApiError } from '../api/client';
import { registerTeam } from '../api/tournamentsApi';
import { useTournamentRegistration } from './useTournamentRegistration';

jest.mock('../api/tournamentsApi');
const registerTeamMock = registerTeam as jest.MockedFunction<typeof registerTeam>;

const submitEvent = { preventDefault: jest.fn() } as unknown as FormEvent<HTMLFormElement>;

beforeEach(() => {
  registerTeamMock.mockReset();
});

test('starts with the first team selected', () => {
  const { result } = renderHook(() => useTournamentRegistration(4, '7'));

  expect(result.current.teamID).toBe('7');
  expect(result.current.registered).toBe(false);
  expect(result.current.error).toBeNull();
});

test('the team the user picks replaces the default', () => {
  const { result } = renderHook(() => useTournamentRegistration(4, '7'));

  act(() => {
    result.current.handleChange({ target: { value: '9' } } as ChangeEvent<HTMLSelectElement>);
  });

  expect(result.current.teamID).toBe('9');
});

test('registers the selected team and reports success', async () => {
  registerTeamMock.mockResolvedValue(undefined);
  const { result } = renderHook(() => useTournamentRegistration(4, '7'));

  await act(async () => {
    await result.current.handleSubmit(submitEvent);
  });

  expect(registerTeamMock).toHaveBeenCalledWith(4, 7);
  expect(submitEvent.preventDefault).toHaveBeenCalled();
  expect(result.current.registered).toBe(true);
  expect(result.current.error).toBeNull();
  expect(result.current.submitting).toBe(false);
});

test('shows the reason the server gave when it refuses', async () => {
  registerTeamMock.mockRejectedValue(new ApiError('Tournament is full', 409));
  const { result } = renderHook(() => useTournamentRegistration(4, '7'));

  await act(async () => {
    await result.current.handleSubmit(submitEvent);
  });

  expect(result.current.error).toBe('Tournament is full');
  expect(result.current.registered).toBe(false);
  expect(result.current.submitting).toBe(false);
});

test('shows a readable message when the server cannot be reached', async () => {
  registerTeamMock.mockRejectedValue(new TypeError('Failed to fetch'));
  const { result } = renderHook(() => useTournamentRegistration(4, '7'));

  await act(async () => {
    await result.current.handleSubmit(submitEvent);
  });

  expect(result.current.error).toBe('The server could not be reached.');
});

test('asks for a team and sends nothing when none is selected', async () => {
  const { result } = renderHook(() => useTournamentRegistration(4, ''));

  await act(async () => {
    await result.current.handleSubmit(submitEvent);
  });

  expect(registerTeamMock).not.toHaveBeenCalled();
  expect(result.current.error).toBe('Choose a team.');
});
