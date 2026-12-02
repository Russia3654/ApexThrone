import { ChangeEvent, FormEvent, useState } from 'react';
import { ApiError } from '../api/client';
import { createInvitation } from '../api/invitationsApi';

export function useInviteForm(teamID: number) {
  const [label, setLabel] = useState('');
  const [link, setLink] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    setLabel(event.target.value);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (saving) return;
    const name = label.trim();
    if (name.length < 1 || name.length > 100) {
      setError('Name: 1 to 100 characters.');
      return;
    }
    setSaving(true);
    setError(null);
    setLink(null);
    try {
      const invitation = await createInvitation(teamID, name);
      setLink(`${window.location.origin}/invite/${invitation.token}`);
      setLabel('');
    } catch (failure) {
      setError(failure instanceof ApiError ? failure.message : 'The server could not be reached.');
    }
    setSaving(false);
  };

  return { label, link, error, saving, handleChange, handleSubmit };
}
