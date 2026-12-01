import { NavItem } from '../types/ui';
import { useAuth } from './useAuth';

export function useAccountLink(): NavItem {
  const { state } = useAuth();
  return state.status === 'authenticated'
    ? { to: '/admin', label: 'Dashboard' }
    : { to: '/admin/login', label: 'Sign in' };
}
