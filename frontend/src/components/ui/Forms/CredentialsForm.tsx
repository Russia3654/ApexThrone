import { ReactNode } from 'react';
import { useUserForm } from '../../../hooks/useUserForm';
import { splitAccent } from '../../../utils/splitAccent';
import Button from '../Buttons/Button';
import AuthShell from './AuthShell';
import TextField from './TextField';

type CredentialsFormProps = {
  title: string;
  subtitle?: string;
  perks?: string[];
  submitLabel: string;
  passwordAutoComplete: 'current-password' | 'new-password';
  form: ReturnType<typeof useUserForm>;
  children: ReactNode;
};

export default function CredentialsForm({
  title,
  subtitle,
  perks,
  submitLabel,
  passwordAutoComplete,
  form,
  children,
}: CredentialsFormProps) {
  const { values, error, submitting, handleChange, handleSubmit } = form;
  const [start, accent] = splitAccent(title);

  return (
    <AuthShell>
      <form
        onSubmit={handleSubmit}
        noValidate
        className="cut-corners relative mx-auto flex w-full max-w-md flex-col gap-4 overflow-hidden bg-surface p-8 shadow-2xl"
      >
        <div
          className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-gold to-crimson"
          aria-hidden
        />
        <div>
          <h1 className="font-display text-3xl font-bold uppercase tracking-widest">
            {start && `${start} `}
            <span className="text-gold">{accent}</span>
          </h1>
          {subtitle && <p className="mt-1 text-ink-muted">{subtitle}</p>}
        </div>
        {perks && (
          <ul className="space-y-2 text-sm text-ink-muted">
            {perks.map((perk) => (
              <li
                key={perk}
                className="relative pl-6 before:absolute before:left-0 before:top-1.5 before:h-2 before:w-2 before:rotate-45 before:bg-gold"
              >
                {perk}
              </li>
            ))}
          </ul>
        )}
        <TextField
          label="Username"
          name="username"
          autoComplete="username"
          maxLength={30}
          value={values.username}
          onChange={handleChange}
        />
        <TextField
          label="Password"
          name="password"
          type="password"
          autoComplete={passwordAutoComplete}
          maxLength={72}
          value={values.password}
          onChange={handleChange}
        />
        {error && (
          <p role="alert" className="text-sm text-crimson">
            {error}
          </p>
        )}
        <Button type="submit" disabled={submitting} fullWidth>
          {submitting ? 'Sending...' : submitLabel}
        </Button>
        <div className="flex flex-col items-center gap-2">{children}</div>
      </form>
    </AuthShell>
  );
}
