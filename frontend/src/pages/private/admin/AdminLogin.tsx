import { Navigate } from 'react-router-dom';
import dimRoom from '../../../assets/art/photo-dim-room.jpg';
import logo from '../../../assets/art/logo-128.png';
import ErrorBanner from '../../../components/ui/Dashboard/ErrorBanner';
import Button from '../../../components/ui/Buttons/Button';
import TextField from '../../../components/ui/Forms/TextField';
import { useAuth } from '../../../hooks/useAuth';
import { useLoginForm } from '../../../hooks/useLoginForm';
import BackLink from '../../../components/ui/Links/BackLink';

export default function AdminLogin() {
  const { state } = useAuth();
  const { values, error, submitting, handleChange, handleSubmit } = useLoginForm();

  if (state.status === 'authenticated') {
    return <Navigate to="/admin" replace />;
  }

  return (
    <main className="grid min-h-screen bg-bg text-ink lg:grid-cols-2">
      <section
        className="relative hidden flex-col justify-end bg-surface bg-cover bg-center p-12 lg:flex"
        style={{ backgroundImage: `url(${dimRoom})` }}
      >
        {/* dark overlay: keeps the text readable and hides photo details */}
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-bg to-bg/40" />
        <div className="relative space-y-4">
          <img src={logo} alt="" className="h-20 w-auto" />
          <h2 className="text-5xl font-bold">
            Admin <span className="text-gold">panel</span>
          </h2>
          <p className="max-w-sm text-ink-muted">Manage the pages, teams and tournaments.</p>
        </div>
      </section>
      <div className="flex items-center justify-center px-6 py-12">
        <form onSubmit={handleSubmit} noValidate className="flex w-full max-w-sm flex-col gap-4">
          <BackLink to="/">Back to site</BackLink>
          <h1 className="font-display text-3xl font-bold uppercase tracking-widest text-gold">
            Admin sign in
          </h1>
          <TextField
            label="Username"
            name="username"
            autoComplete="username"
            value={values.username}
            onChange={handleChange}
          />
          <TextField
            label="Password"
            name="password"
            type="password"
            autoComplete="current-password"
            value={values.password}
            onChange={handleChange}
          />
          {error && <ErrorBanner message={error} />}
          <Button type="submit" disabled={submitting}>
            {submitting ? 'Signing in...' : 'Sign in'}
          </Button>
        </form>
      </div>
    </main>
  );
}
