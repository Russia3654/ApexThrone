import { ChangeEvent, FormEvent, useState } from 'react';
import { ApiError } from '../api/client';
import { Credentials } from '../types/api';
import { credentialsError, CredentialsMode } from '../utils/credentials';
import { useUserAuth } from './useUserAuth';

export function useUserForm(mode: CredentialsMode) {
  const { signIn, signUp } = useUserAuth();
  const [values, setValues] = useState<Credentials>({ username: '', password: '' });
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;
    const problem = credentialsError(mode, values);
    if (problem !== null) {
      setError(problem);
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await (mode === 'login' ? signIn(values) : signUp(values));
    } catch (failure) {
      setError(failure instanceof ApiError ? failure.message : 'The server could not be reached.');
      setSubmitting(false);
    }
  };

  return { values, error, submitting, handleChange, handleSubmit };
}
