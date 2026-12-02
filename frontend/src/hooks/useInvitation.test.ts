import { act, renderHook, waitFor } from '@testing-library/react';
import { ApiError } from '../api/client';
import { acceptInvitation, getInvitation } from '../api/invitationsApi';
import { InvitationPreview } from '../types/invitations';
import { useInvitation } from './useInvitation';

jest.mock('../api/invitationsApi');
const getMock = getInvitation as jest.MockedFunction<typeof getInvitation>;
const acceptMock = acceptInvitation as jest.MockedFunction<typeof acceptInvitation>;

const preview: InvitationPreview = {
  team_name: 'Wolves',
  game_name: 'Valorant',
  label: 'Alex',
  expires_at: '2026-12-10 10:00:00',
};

async function setupReady() {
  getMock.mockResolvedValue(preview);
  const view = renderHook(() => useInvitation('tok'));
  await waitFor(() => expect(view.result.current.state.status).toBe('ready'));
  return view;
}

test('loads the preview of the token', async () => {
  getMock.mockResolvedValue(preview);
  const { result } = renderHook(() => useInvitation('tok'));

  expect(result.current.state).toEqual({ status: 'loading' });
  await waitFor(() =>
    expect(result.current.state).toEqual({ status: 'ready', invitation: preview }),
  );
  expect(getMock).toHaveBeenCalledWith('tok');
});

test.each([
  [new ApiError('Invitation not found', 404), 'This invitation is not valid any more.'],
  [new TypeError('Failed to fetch'), 'The invitation could not be loaded.'],
])('a load failure (%s) becomes a readable message', async (failure, message) => {
  getMock.mockRejectedValue(failure);
  const { result } = renderHook(() => useInvitation('tok'));

  await waitFor(() => expect(result.current.state).toEqual({ status: 'error', message }));
});

test('joining sends the token and then shows the team', async () => {
  const view = await setupReady();
  acceptMock.mockResolvedValue({ id: 3, name: 'Wolves' });

  await act(() => view.result.current.join());

  expect(acceptMock).toHaveBeenCalledWith('tok');
  expect(view.result.current.state).toEqual({
    status: 'joined',
    team: { id: 3, name: 'Wolves' },
  });
  expect(view.result.current.joining).toBe(false);
});

test.each([
  [new ApiError('Team is full', 409), 'Team is full'],
  [new ApiError('Already a member', 409), 'Already a member'],
  [new TypeError('Failed to fetch'), 'The server could not be reached.'],
])('a refused join (%s) is shown and the preview stays', async (failure, message) => {
  const view = await setupReady();
  acceptMock.mockRejectedValue(failure);

  await act(() => view.result.current.join());

  expect(view.result.current.actionError).toBe(message);
  expect(view.result.current.state).toEqual({ status: 'ready', invitation: preview });
  expect(view.result.current.joining).toBe(false);
});
