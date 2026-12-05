import { useParams } from 'react-router-dom';
import InvitationView from '../../components/ui/Dashboard/InvitationView';
import BackLink from '../../components/ui/Links/BackLink';
import LinkButton from '../../components/ui/Links/LinkButton';
import { useInvitation } from '../../hooks/useInvitation';
import { useUserAuth } from '../../hooks/useUserAuth';
import { nextQuery } from '../../utils/nextPath';

export default function Invite() {
  const { token = '' } = useParams();
  const { state: auth } = useUserAuth();
  const { state, joining, actionError, join } = useInvitation(token);
  const signedIn = auth.status === 'authenticated';
  const next = nextQuery(`/invite/${token}`);

  return (
    <div className="mx-auto flex w-full max-w-lg flex-col gap-6">
      <h1 className="sr-only">Team invitation</h1>
      <InvitationView
        state={state}
        signedIn={signedIn}
        joining={joining}
        actionError={actionError}
        onJoin={join}
      />
      {state.status === 'ready' && auth.status === 'anonymous' && (
        <section className="cut-corners flex flex-col items-start gap-3 border-t-2 border-surface-2 bg-surface p-8">
          <h2 className="text-2xl font-bold">Sign in to join</h2>
          <p className="text-ink-muted">
            Sign in or create an account and you will come straight back here to join.
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <LinkButton to={`/login${next}`}>Sign in</LinkButton>
            <BackLink to={`/register${next}`}>No account yet? Create one</BackLink>
          </div>
        </section>
      )}
      {state.status === 'joined' && <LinkButton to="/dashboard">Go to my dashboard</LinkButton>}
    </div>
  );
}
