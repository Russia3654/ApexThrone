import { useContext } from 'react';
import { UserAuthContext } from '../context/UserAuthContext';
import { UserAuthContextValue } from '../types/auth';

export function useUserAuth(): UserAuthContextValue {
  const value = useContext(UserAuthContext);
  if (value === null) {
    throw new Error('useUserAuth must be used inside UserAuthProvider');
  }
  return value;
}
