import { createContext, ReactNode, useEffect, useState } from 'react';
import { getCurrentUser, loginUser, logoutUser, registerUser } from '../api/userApi';
import { Credentials } from '../types/api';
import { UserAuthContextValue, UserAuthState } from '../types/auth';

export const UserAuthContext = createContext<UserAuthContextValue | null>(null);

export function UserAuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<UserAuthState>({ status: 'loading' });

  useEffect(() => {
    let active = true;
    getCurrentUser()
      .then((user) => {
        if (!active) return;
        setState(user ? { status: 'authenticated', user } : { status: 'anonymous' });
      })
      .catch(() => {
        if (active) setState({ status: 'error' });
      });
    return () => {
      active = false;
    };
  }, []);

  const signIn = async (credentials: Credentials) => {
    const user = await loginUser(credentials);
    setState({ status: 'authenticated', user });
  };

  // registering does not open a session, so log in right after
  const signUp = async (credentials: Credentials) => {
    await registerUser(credentials);
    await signIn(credentials);
  };

  const signOut = async () => {
    await logoutUser();
    setState({ status: 'anonymous' });
  };

  return (
    <UserAuthContext.Provider value={{ state, signIn, signUp, signOut }}>
      {children}
    </UserAuthContext.Provider>
  );
}
