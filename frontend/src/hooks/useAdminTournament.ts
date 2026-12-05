import { useEffect, useState } from 'react';
import { getAdminTournament } from '../api/adminTournamentsApi';
import { ApiError } from '../api/client';
import { Tournament } from '../types/tournaments';
import { SESSION_EXPIRED } from '../utils/messages';

type AdminTournamentState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; tournament: Tournament };

function failureMessage(error: unknown): string {
  const status = error instanceof ApiError ? error.status : 0;
  if (status === 401) return SESSION_EXPIRED;
  if (status === 400 || status === 404) return 'Tournament not found.';
  return 'The tournament could not be loaded.';
}

export function useAdminTournament(id: number): AdminTournamentState {
  const [state, setState] = useState<AdminTournamentState>({ status: 'loading' });

  useEffect(() => {
    let active = true;
    getAdminTournament(id)
      .then((tournament) => {
        if (active) setState({ status: 'ready', tournament });
      })
      .catch((error: unknown) => {
        if (active) setState({ status: 'error', message: failureMessage(error) });
      });
    return () => {
      active = false;
    };
  }, [id]);

  return state;
}
