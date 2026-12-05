import { Navigate, useSearchParams } from 'react-router-dom';
import CredentialsForm from '../../components/ui/Forms/CredentialsForm';
import BackLink from '../../components/ui/Links/BackLink';
import { useUserAuth } from '../../hooks/useUserAuth';
import { useUserForm } from '../../hooks/useUserForm';
import { nextQuery, safeNext } from '../../utils/nextPath';

export default function Login() {
  const { state } = useUserAuth();
  const form = useUserForm('login');
  const next = safeNext(useSearchParams()[0].get('next'));

  if (state.status === 'authenticated') {
    return <Navigate to={next} replace />;
  }

  return (
    <CredentialsForm
      title="Welcome back"
      subtitle="Sign in to manage your teams and tournaments."
      submitLabel="Sign in"
      passwordAutoComplete="current-password"
      form={form}
    >
      <BackLink to={`/register${nextQuery(next)}`}>No account yet? Create one</BackLink>
    </CredentialsForm>
  );
}
