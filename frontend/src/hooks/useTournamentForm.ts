import { ChangeEvent, FormEvent, useEffect, useState } from 'react';
import { createTournament, getAdminTournament, updateTournament } from '../api/adminTournamentsApi';
import { ApiError } from '../api/client';
import { getGames } from '../api/teamsApi';
import { SESSION_EXPIRED } from '../utils/messages';
import {
  EMPTY_TOURNAMENT_VALUES,
  toTournamentInput,
  toTournamentValues,
  validateTournament,
} from '../utils/tournamentForm';

type LoadState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; gameOptions: { value: string; label: string }[] };

function loadMessage(failure: unknown): string {
  const status = failure instanceof ApiError ? failure.status : 0;
  if (status === 401) return SESSION_EXPIRED;
  if (status === 400 || status === 404) return 'Tournament not found.';
  return 'The form could not be loaded.';
}

// id null = a new tournament, otherwise the tournament to edit
export function useTournamentForm(id: number | null, onSaved: () => void) {
  const [load, setLoad] = useState<LoadState>({ status: 'loading' });
  const [values, setValues] = useState(EMPTY_TOURNAMENT_VALUES);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all([getGames(), id === null ? Promise.resolve(null) : getAdminTournament(id)])
      .then(([games, tournament]) => {
        if (!active) return;
        const gameOptions = games.map((game) => ({ value: String(game.id), label: game.name }));
        setValues(
          tournament
            ? toTournamentValues(tournament)
            : { ...EMPTY_TOURNAMENT_VALUES, game_ID: gameOptions[0]?.value ?? '' },
        );
        setLoad({ status: 'ready', gameOptions });
      })
      .catch((failure: unknown) => {
        if (active) setLoad({ status: 'error', message: loadMessage(failure) });
      });
    return () => {
      active = false;
    };
  }, [id]);

  const handleChange = (
    event: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (saving) return;
    const problem = validateTournament(values);
    if (problem !== null) {
      setError(problem);
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const input = toTournamentInput(values);
      if (id === null) {
        await createTournament(input);
      } else {
        await updateTournament(id, input);
      }
      onSaved();
    } catch (failure) {
      setError(failure instanceof ApiError ? failure.message : 'The server could not be reached.');
      setSaving(false);
    }
  };

  return { load, values, error, saving, handleChange, handleSubmit };
}
