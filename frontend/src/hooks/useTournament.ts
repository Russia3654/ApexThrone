import { useEffect, useState } from 'react';
import { ApiError } from '../api/client';
import { getTournament } from '../api/tournamentsApi';
import { PublicTournament } from '../types/tournaments';

export type TournamentState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; tournament: PublicTournament };

export function useTournament(id: number): TournamentState {
  const [state, setState] = useState<TournamentState>({ status: 'loading' });

  useEffect(() => {
    let active = true;
    setState({ status: 'loading' });
    getTournament(id)
      .then((tournament) => {
        if (active) setState({ status: 'ready', tournament });
      })
      .catch((failure: unknown) => {
        if (!active) return;
        // 404: hidden or unknown. 400: the id in the address is not a number.
        const notAvailable =
          failure instanceof ApiError && (failure.status === 404 || failure.status === 400);
        setState({
          status: 'error',
          message: notAvailable
            ? 'This tournament is not available.'
            : 'The tournament could not be loaded.',
        });
      });
    return () => {
      active = false;
    };
  }, [id]);

  return state;
}
