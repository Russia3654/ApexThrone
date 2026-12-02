import { useEffect, useState } from 'react';
import { ApiError } from '../api/client';
import { acceptInvitation, getInvitation } from '../api/invitationsApi';
import { InvitationPreview, JoinedTeam } from '../types/invitations';

export type InvitationState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; invitation: InvitationPreview }
  | { status: 'joined'; team: JoinedTeam };

export function useInvitation(token: string) {
  const [state, setState] = useState<InvitationState>({ status: 'loading' });
  const [joining, setJoining] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    getInvitation(token)
      .then((invitation) => {
        if (active) setState({ status: 'ready', invitation });
      })
      .catch((failure) => {
        if (!active) return;
        const message =
          failure instanceof ApiError && failure.status === 404
            ? 'This invitation is not valid any more.'
            : 'The invitation could not be loaded.';
        setState({ status: 'error', message });
      });
    return () => {
      active = false;
    };
  }, [token]);

  const join = async () => {
    if (joining) return;
    setJoining(true);
    setActionError(null);
    try {
      const team = await acceptInvitation(token);
      setState({ status: 'joined', team });
    } catch (failure) {
      setActionError(
        failure instanceof ApiError ? failure.message : 'The server could not be reached.',
      );
    }
    setJoining(false);
  };

  return { state, joining, actionError, join };
}
