import { InvitationState } from '../../../hooks/useInvitation';
import { gameBanner, gamePhoto } from '../../../utils/gameBanner';
import Button from '../Buttons/Button';
import StateMessage from '../Content/StateMessage';
import LinkButton from '../Links/LinkButton';
import ErrorBanner from './ErrorBanner';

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
    return <StateMessage kind="loading" label="Loading the invitation..." cards={1} />;
  }
  if (state.status === 'error') {
    return (
      <div role="alert" className="cut-corners space-y-3 border-t-4 border-crimson bg-surface p-8">
        <h2 className="text-2xl font-bold">Link no longer valid</h2>
        <p className="text-ink-muted">{state.message}</p>
        <LinkButton to="/" variant="primaryOutline">
          Back to home
        </LinkButton>
      </div>
    );
  }
  if (state.status === 'joined') {
    return <p role="status">{`You joined ${state.team.name}.`}</p>;
  }
  const { invitation } = state;
  const picture = gamePhoto(invitation.game_name) ?? gameBanner(invitation.game_name);
  return (
    <div className="cut-corners flex flex-col border-t-2 border-gold bg-surface">
      <div className="relative h-36">
        <img src={picture} alt="" className="h-full w-full object-cover" />
        <div
          aria-hidden
          className="absolute inset-0 bg-gradient-to-t from-surface to-transparent"
        />
      </div>
      <div className="flex flex-col gap-4 p-8 pt-2">
        <p className="font-display text-sm font-bold uppercase tracking-[0.3em] text-gold">
          You are invited
        </p>
        <h2 className="font-display text-4xl font-bold normal-case">{invitation.team_name}</h2>
        <p className="text-sm text-ink-muted">{`${invitation.game_name}, invitation for ${invitation.label}`}</p>
        {actionError && <ErrorBanner message={actionError} />}
        {signedIn && (
          <Button onClick={onJoin} disabled={joining}>
            {joining ? 'Joining...' : 'Join this team'}
          </Button>
        )}
      </div>
    </div>
  );
}
