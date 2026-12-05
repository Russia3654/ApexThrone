import { fireEvent, render, screen } from '@testing-library/react';
import { AdminTeam, TeamStatus } from '../../../types/teams';
import AdminTeamRow from './AdminTeamRow';

function renderRow(status: TeamStatus, busy = false) {
  const team: AdminTeam = {
    id: 3,
    name: 'Wolves',
    status,
    game_name: 'Valorant',
    owner: 'player_one',
  };
  const onDecide = jest.fn();
  render(
    <table>
      <tbody>
        <AdminTeamRow team={team} busy={busy} onDecide={onDecide} />
      </tbody>
    </table>,
  );
  return { onDecide };
}

const approve = () => screen.getByRole('button', { name: 'Approve Wolves' });
const reject = () => screen.getByRole('button', { name: 'Reject Wolves' });
const confirmReject = () => screen.getByRole('button', { name: 'Confirm reject Wolves' });
const cancel = () => screen.getByRole('button', { name: 'Cancel rejecting Wolves' });

test('shows the team, its game, its owner and its status', () => {
  renderRow('pending');

  expect(screen.getByRole('rowheader', { name: 'Wolves' })).toBeInTheDocument();
  expect(screen.getByRole('cell', { name: 'Valorant' })).toBeInTheDocument();
  expect(screen.getByRole('cell', { name: 'player_one' })).toBeInTheDocument();
  expect(screen.getByRole('cell', { name: 'Waiting for admin approval' })).toBeInTheDocument();
});

test('approving needs one click', () => {
  const { onDecide } = renderRow('pending');

  fireEvent.click(approve());

  expect(onDecide).toHaveBeenCalledWith(3, 'approved');
});

test('the first click on Reject only asks for confirmation', () => {
  const { onDecide } = renderRow('pending');

  fireEvent.click(reject());

  expect(onDecide).not.toHaveBeenCalled();
  expect(confirmReject()).toBeEnabled();
  expect(cancel()).toBeEnabled();
  expect(screen.getByRole('status')).toHaveTextContent('Confirm to reject Wolves');
});

test('confirming rejects the team and goes back to normal', () => {
  const { onDecide } = renderRow('pending');
  fireEvent.click(reject());

  fireEvent.click(confirmReject());

  expect(onDecide).toHaveBeenCalledTimes(1);
  expect(onDecide).toHaveBeenCalledWith(3, 'rejected');
  expect(reject()).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: 'Cancel rejecting Wolves' })).not.toBeInTheDocument();
});

test('cancelling rejects nothing', () => {
  const { onDecide } = renderRow('pending');
  fireEvent.click(reject());

  fireEvent.click(cancel());

  expect(onDecide).not.toHaveBeenCalled();
  expect(reject()).toBeInTheDocument();
});

test('approving while a rejection waits for confirmation cancels it', () => {
  const { onDecide } = renderRow('pending');
  fireEvent.click(reject());

  fireEvent.click(approve());

  expect(onDecide).toHaveBeenCalledTimes(1);
  expect(onDecide).toHaveBeenCalledWith(3, 'approved');
  expect(reject()).toBeInTheDocument();
});

test('an approved team can only be rejected', () => {
  renderRow('approved');

  expect(screen.queryByRole('button', { name: 'Approve Wolves' })).not.toBeInTheDocument();
  expect(reject()).toBeEnabled();
});

test('a rejected team can only be approved', () => {
  renderRow('rejected');

  expect(approve()).toBeEnabled();
  expect(screen.queryByRole('button', { name: 'Reject Wolves' })).not.toBeInTheDocument();
});

test('nothing can be clicked while a decision is being sent', () => {
  renderRow('pending', true);

  expect(approve()).toBeDisabled();
  expect(reject()).toBeDisabled();
});
