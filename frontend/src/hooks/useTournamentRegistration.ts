import { ChangeEvent, FormEvent, useState } from 'react';
import { ApiError } from '../api/client';
import { registerTeam } from '../api/tournamentsApi';

export function useTournamentRegistration(tournamentID: number, defaultTeamID: string) {
  const [picked, setPicked] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [registered, setRegistered] = useState(false);
  // until the user picks a team, the first one is selected
  const teamID = picked || defaultTeamID;

  const handleChange = (event: ChangeEvent<HTMLSelectElement>) => setPicked(event.target.value);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;
    if (teamID === '') {
      setError('Choose a team.');
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await registerTeam(tournamentID, Number(teamID));
      setRegistered(true);
    } catch (failure) {
      setError(failure instanceof ApiError ? failure.message : 'The server could not be reached.');
    }
    setSubmitting(false);
  };

  return { teamID, submitting, error, registered, handleChange, handleSubmit };
}
