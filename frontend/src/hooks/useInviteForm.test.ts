import { act, renderHook } from '@testing-library/react';
import { ChangeEvent, FormEvent } from 'react';
import { ApiError } from '../api/client';
import { createInvitation } from '../api/invitationsApi';
import { useInviteForm } from './useInviteForm';

jest.mock('../api/invitationsApi');
const createMock = createInvitation as jest.MockedFunction<typeof createInvitation>;

type View = ReturnType<typeof renderHook<ReturnType<typeof useInviteForm>, unknown>>;

function setup(): View {
  return renderHook(() => useInviteForm(7));
}

function type({ result }: View, value: string) {
  act(() => {
    result.current.handleChange({ target: { value } } as ChangeEvent<HTMLInputElement>);
  });
}

async function submit({ result }: View) {
  await act(() =>
    result.current.handleSubmit({
      preventDefault: jest.fn(),
    } as unknown as FormEvent<HTMLFormElement>),
  );
}

test.each(['', '   ', 'a'.repeat(101)])(
  'the name "%s" is refused without calling the server',
  async (name) => {
    const view = setup();
    type(view, name);

    await submit(view);

    expect(view.result.current.error).toBe('Name: 1 to 100 characters.');
    expect(createMock).not.toHaveBeenCalled();
  },
);

test('sends the trimmed name for this team and builds the link from the token', async () => {
  createMock.mockResolvedValue({
    id: 1,
    label: 'Alex',
    expires_at: '2026-12-10 10:00:00',
    token: 'a'.repeat(64),
  });
  const view = setup();
  type(view, '  Alex  ');

  await submit(view);

  expect(createMock).toHaveBeenCalledWith(7, 'Alex');
  expect(view.result.current.link).toBe(`${window.location.origin}/invite/${'a'.repeat(64)}`);
  expect(view.result.current.label).toBe('');
  expect(view.result.current.error).toBeNull();
  expect(view.result.current.saving).toBe(false);
});

test('a refusal shows the server message and no link', async () => {
  createMock.mockRejectedValue(new ApiError('Team not approved', 409));
  const view = setup();
  type(view, 'Alex');

  await submit(view);

  expect(view.result.current.error).toBe('Team not approved');
  expect(view.result.current.link).toBeNull();
  expect(view.result.current.label).toBe('Alex');
  expect(view.result.current.saving).toBe(false);
});

test('an unreachable server gets a readable message', async () => {
  createMock.mockRejectedValue(new TypeError('Failed to fetch'));
  const view = setup();
  type(view, 'Alex');

  await submit(view);

  expect(view.result.current.error).toBe('The server could not be reached.');
});
