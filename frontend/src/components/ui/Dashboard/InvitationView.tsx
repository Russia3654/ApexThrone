import { InvitationState } from '../../../hooks/useInvitation';
import Button from '../Buttons/Button';

type InvitationViewProps = {
  state: InvitationState;
  signedIn: boolean;
  joining: boolean;
  actionError: string | null;
  onJoin: () => void;
};

export default function InvitationView({
  state,
  signedIn,
  joining,
  actionError,
  onJoin,
}: InvitationViewProps) {
  if (state.status === 'loading') {
    return (
      <p role="status" className="text-ink-muted">
        Loading the invitation...
      </p>
    );
  }
  if (state.status === 'error') {
    return (
      <p role="alert" className="text-crimson">
        {state.message}
      </p>
    );
  }
  if (state.status === 'joined') {
    return <p role="status">{`You joined ${state.team.name}.`}</p>;
  }
  return (
    <div className="flex flex-col gap-3 border border-surface-2 bg-surface p-4">
      <h2 className="font-display text-2xl font-bold normal-case text-gold">
        {state.invitation.team_name}
      </h2>
      <p className="text-sm text-ink-muted">{`${state.invitation.game_name}, invitation for ${state.invitation.label}`}</p>
      {actionError && (
        <p role="alert" className="text-sm text-crimson">
          {actionError}
        </p>
      )}
      {signedIn && (
        <Button onClick={onJoin} disabled={joining}>
          {joining ? 'Joining...' : 'Join this team'}
        </Button>
      )}
    </div>
  );
}
