import { useEffect, useState } from 'react';
import { getTournaments } from '../api/tournamentsApi';
import { TournamentSummary } from '../types/tournaments';

export type TournamentsState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; tournaments: TournamentSummary[] };

export function useTournaments(): TournamentsState {
  const [state, setState] = useState<TournamentsState>({ status: 'loading' });

  useEffect(() => {
    let active = true;
    getTournaments()
      .then((tournaments) => {
        if (active) setState({ status: 'ready', tournaments });
      })
      .catch(() => {
        if (active) setState({ status: 'error', message: 'The tournaments could not be loaded.' });
      });
    return () => {
      active = false;
    };
  }, []);

  return state;
}
