import { useState } from 'react';
import { useUserAuth } from './useUserAuth';

export function useUserSignOut() {
  const { signOut } = useUserAuth();
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  const handleSignOut = async () => {
    setBusy(true);
    setFailed(false);
    try {
      await signOut();
    } catch {
      setFailed(true);
      setBusy(false);
    }
  };

  return { busy, failed, handleSignOut };
}
