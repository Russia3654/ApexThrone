import { Outlet } from 'react-router-dom';
import { useMyRegistrations } from '../../hooks/useMyRegistrations';
import { useMyTeams } from '../../hooks/useMyTeams';
import { UserAreaContext } from '../../hooks/useUserArea';
import { useUserAuth } from '../../hooks/useUserAuth';
import UserSidebar from './UserSidebar';

// Sidebar on the left, the page on the right. Teams and registrations load once, here.
export default function UserLayout() {
  const { state } = useUserAuth();
  const teams = useMyTeams();
  const registrations = useMyRegistrations();

  // RequireUser already guarantees this; the line tells TypeScript that `user` exists
  if (state.status !== 'authenticated') {
    return null;
  }

  const context: UserAreaContext = { teams, registrations };

  return (
    <div className="mx-auto grid w-full max-w-6xl gap-8 px-6 py-10 lg:grid-cols-[250px_1fr]">
      <UserSidebar username={state.user.username} teams={teams.state} />
      <div className="min-w-0">
        <Outlet context={context} />
      </div>
    </div>
  );
}
