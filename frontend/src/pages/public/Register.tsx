import { Navigate, useSearchParams } from 'react-router-dom';
import CredentialsForm from '../../components/ui/Forms/CredentialsForm';
import BackLink from '../../components/ui/Links/BackLink';
import { useUserAuth } from '../../hooks/useUserAuth';
import { useUserForm } from '../../hooks/useUserForm';
import { nextQuery, safeNext } from '../../utils/nextPath';

export default function Register() {
  const { state } = useUserAuth();
  const form = useUserForm('register');
  const next = safeNext(useSearchParams()[0].get('next'));

  if (state.status === 'authenticated') {
    return <Navigate to={next} replace />;
  }

  return (
    <CredentialsForm
      title="Join the throne"
      subtitle="Create your account in under a minute."
      perks={[
        'Create a team for your game',
        'Invite your players with a link',
        'Register for university tournaments',
      ]}
      submitLabel="Register"
      passwordAutoComplete="new-password"
      form={form}
    >
      <p className="text-sm text-ink-muted">
        Username: 3 to 30 letters, numbers or underscores. Password: at least 8 characters.
      </p>
      <BackLink to={`/login${nextQuery(next)}`}>Already registered? Sign in</BackLink>
    </CredentialsForm>
  );
}
