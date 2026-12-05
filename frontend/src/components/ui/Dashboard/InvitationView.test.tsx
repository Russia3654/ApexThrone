import { ReactNode } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { InvitationState } from '../../../hooks/useInvitation';
import InvitationView from './InvitationView';

jest.mock('react-router-dom', () => {
  const { createElement } = jest.requireActual('react');
  return {
    Link: ({ to, children, className }: { to: string; children: ReactNode; className?: string }) =>
      createElement('a', { href: to, className }, children),
  };
});

const ready: InvitationState = {
  status: 'ready',
  invitation: {
    team_name: 'Wolves',
    game_name: 'Valorant',
    label: 'Alex',
    expires_at: '2026-12-10 10:00:00',
  },
};

function show(state: InvitationState, extra: { signedIn?: boolean; joining?: boolean } = {}) {
  const onJoin = jest.fn();
  render(
    <InvitationView
      state={state}
      signedIn={extra.signedIn ?? true}
      joining={extra.joining ?? false}
      actionError={null}
      onJoin={onJoin}
    />,
  );
  return { onJoin };
}

test('while loading it says so', () => {
  show({ status: 'loading' });

  expect(screen.getByRole('status')).toHaveTextContent('Loading the invitation...');
});

test('an error is announced', () => {
  show({ status: 'error', message: 'This invitation is not valid any more.' });

  expect(screen.getByRole('alert')).toHaveTextContent('This invitation is not valid any more.');
});

test('shows the team, the game and the label, and a signed-in user can join', () => {
  const { onJoin } = show(ready);

  expect(screen.getByRole('heading', { name: 'Wolves' })).toBeInTheDocument();
  expect(screen.getByText('Valorant, invitation for Alex')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Join this team' }));
  expect(onJoin).toHaveBeenCalledTimes(1);
});

test('a game without a picture still shows the invitation', () => {
  show({
    status: 'ready',
    invitation: { ...ready.invitation, game_name: 'Chess' },
  });

  expect(screen.getByRole('heading', { name: 'Wolves' })).toBeInTheDocument();
  expect(screen.getByText('Chess, invitation for Alex')).toBeInTheDocument();
});

test('a visitor without an account sees no join button', () => {
  show(ready, { signedIn: false });

  expect(screen.queryByRole('button')).not.toBeInTheDocument();
});

test('the join button is disabled while joining', () => {
  show(ready, { joining: true });

  expect(screen.getByRole('button', { name: 'Joining...' })).toBeDisabled();
});

test('after joining it names the team', () => {
  show({ status: 'joined', team: { id: 3, name: 'Wolves' } });

  expect(screen.getByRole('status')).toHaveTextContent('You joined Wolves.');
});
