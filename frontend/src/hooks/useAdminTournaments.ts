import { useEffect, useState } from 'react';
import { listAdminTournaments } from '../api/adminTournamentsApi';
import { ApiError } from '../api/client';
import { AdminTournamentSummary } from '../types/tournaments';
import { SESSION_EXPIRED } from '../utils/messages';

type AdminTournamentsState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; tournaments: AdminTournamentSummary[] };

export function useAdminTournaments(): AdminTournamentsState {
  const [state, setState] = useState<AdminTournamentsState>({ status: 'loading' });

  useEffect(() => {
    let active = true;
    listAdminTournaments()
      .then((tournaments) => {
        if (active) setState({ status: 'ready', tournaments });
      })
      .catch((error: unknown) => {
        if (!active) return;
        const expired = error instanceof ApiError && error.status === 401;
        const message = expired ? SESSION_EXPIRED : 'The tournaments could not be loaded.';
        setState({ status: 'error', message });
      });
    return () => {
      active = false;
    };
  }, []);

  return state;
}
