import { NavItem } from '../types/ui';
import { useAuth } from './useAuth';
import { useUserAuth } from './useUserAuth';

export function useAccountLink(): NavItem {
  const { state: admin } = useAuth();
  const { state: user } = useUserAuth();

  if (admin.status === 'authenticated') {
    return { to: '/admin', label: 'Dashboard' };
  }
  if (user.status === 'authenticated') {
    return { to: '/dashboard', label: 'Dashboard' };
  }
  return { to: '/login', label: 'Sign in' };
}
