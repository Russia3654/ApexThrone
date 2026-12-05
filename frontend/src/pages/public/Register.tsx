import { Navigate } from 'react-router-dom';
import CredentialsForm from '../../components/ui/Forms/CredentialsForm';
import BackLink from '../../components/ui/Links/BackLink';
import { useUserAuth } from '../../hooks/useUserAuth';
import { useUserForm } from '../../hooks/useUserForm';

export default function Register() {
  const { state } = useUserAuth();
  const form = useUserForm('register');

  if (state.status === 'authenticated') {
    return <Navigate to="/dashboard" replace />;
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
      <BackLink to="/login">Already registered? Sign in</BackLink>
    </CredentialsForm>
  );
}
