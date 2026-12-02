import { useParams } from 'react-router-dom';
import InvitationView from '../../components/ui/Dashboard/InvitationView';
import BackLink from '../../components/ui/Links/BackLink';
import LinkButton from '../../components/ui/Links/LinkButton';
import { useInvitation } from '../../hooks/useInvitation';
import { useUserAuth } from '../../hooks/useUserAuth';

export default function Invite() {
  const { token = '' } = useParams();
  const { state: auth } = useUserAuth();
  const { state, joining, actionError, join } = useInvitation(token);
  const signedIn = auth.status === 'authenticated';

  return (
    <div className="flex flex-col gap-6">
      <h1 className="font-display text-3xl font-bold uppercase tracking-widest text-gold">
        Team invitation
      </h1>
      <InvitationView
        state={state}
        signedIn={signedIn}
        joining={joining}
        actionError={actionError}
        onJoin={join}
      />
      {state.status === 'ready' && auth.status === 'anonymous' && (
        <div className="flex flex-col items-start gap-2">
          <p>Sign in or create an account, then open this link again to join.</p>
          <LinkButton to="/login">Sign in</LinkButton>
          <BackLink to="/register">No account yet? Create one</BackLink>
        </div>
      )}
      {state.status === 'joined' && <LinkButton to="/dashboard">Go to my dashboard</LinkButton>}
    </div>
  );
}
