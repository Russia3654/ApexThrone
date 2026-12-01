import { ReactNode } from 'react';
import { useUserForm } from '../../../hooks/useUserForm';
import Button from '../Buttons/Button';
import TextField from './TextField';

type CredentialsFormProps = {
  title: string;
  submitLabel: string;
  passwordAutoComplete: 'current-password' | 'new-password';
  form: ReturnType<typeof useUserForm>;
  children: ReactNode;
};

export default function CredentialsForm({
  title,
  submitLabel,
  passwordAutoComplete,
  form,
  children,
}: CredentialsFormProps) {
  const { values, error, submitting, handleChange, handleSubmit } = form;

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="mx-auto flex w-full max-w-sm flex-col gap-4"
    >
      <h1 className="font-display text-3xl font-bold uppercase tracking-widest text-gold">
        {title}
      </h1>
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
      <Button type="submit" disabled={submitting}>
        {submitting ? 'Sending...' : submitLabel}
      </Button>
      {children}
    </form>
  );
}
