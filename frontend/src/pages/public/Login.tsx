import { Navigate } from 'react-router-dom';
import CredentialsForm from '../../components/ui/Forms/CredentialsForm';
import BackLink from '../../components/ui/Links/BackLink';
import { useUserAuth } from '../../hooks/useUserAuth';
import { useUserForm } from '../../hooks/useUserForm';

export default function Login() {
  const { state } = useUserAuth();
  const form = useUserForm('login');

  if (state.status === 'authenticated') {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <CredentialsForm
      title="Welcome back"
      subtitle="Sign in to manage your teams and tournaments."
      submitLabel="Sign in"
      passwordAutoComplete="current-password"
      form={form}
    >
      <BackLink to="/register">No account yet? Create one</BackLink>
      <BackLink to="/admin/login">Admin sign in</BackLink>
    </CredentialsForm>
  );
}
