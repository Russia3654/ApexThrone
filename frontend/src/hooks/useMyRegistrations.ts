import { useEffect, useState } from 'react';
import { ApiError } from '../api/client';
import { getMyRegistrations } from '../api/tournamentsApi';
import { MyRegistration } from '../types/tournaments';
import { SESSION_EXPIRED } from '../utils/messages';

export type MyRegistrationsState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; registrations: MyRegistration[] };

export function useMyRegistrations(): MyRegistrationsState {
  const [state, setState] = useState<MyRegistrationsState>({ status: 'loading' });

  useEffect(() => {
    let active = true;
    getMyRegistrations()
      .then((registrations) => {
        if (active) setState({ status: 'ready', registrations });
      })
      .catch((error: unknown) => {
        if (!active) return;
        const expired = error instanceof ApiError && error.status === 401;
        setState({
          status: 'error',
          message: expired ? SESSION_EXPIRED : 'Your tournaments could not be loaded.',
        });
      });
    return () => {
      active = false;
    };
  }, []);

  return state;
}
