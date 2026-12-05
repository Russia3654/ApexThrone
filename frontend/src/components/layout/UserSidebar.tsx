import { NavLink } from 'react-router-dom';
import { MyTeamsState } from '../../hooks/useMyTeams';
import { useUserSignOut } from '../../hooks/useUserSignOut';

type UserSidebarProps = { username: string; teams: MyTeamsState };

const LINKS = [
  { to: '/dashboard', label: 'Overview', end: true },
  { to: '/dashboard/teams', label: 'My teams', end: false },
  { to: '/dashboard/tournaments', label: 'My tournaments', end: false },
  { to: '/dashboard/create', label: 'Create a team', end: false },
];

const ITEM =
  'block border-l-2 px-4 py-2 font-display uppercase tracking-wider focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold';

function role(teams: MyTeamsState): string {
  if (teams.status !== 'ready') return '';
  const captained = teams.teams.filter((team) => team.role === 'captain').length;
  if (captained === 0) return 'Player';
  return `Captain of ${captained} ${captained === 1 ? 'team' : 'teams'}`;
}

export default function UserSidebar({ username, teams }: UserSidebarProps) {
  const { busy, failed, handleSignOut } = useUserSignOut();

  return (
    <aside className="flex flex-col gap-4 lg:sticky lg:top-6 lg:self-start">
      <div className="flex items-center gap-3">
        <div
          aria-hidden="true"
          className="grid h-12 w-12 place-items-center bg-gold font-display text-2xl font-bold uppercase text-bg"
        >
          {username.charAt(0)}
        </div>
        <div>
          <p className="font-display text-lg font-bold">{username}</p>
          <p className="text-sm text-ink-muted">{role(teams)}</p>
        </div>
      </div>
      <nav aria-label="Dashboard">
        <ul className="flex flex-wrap gap-x-2 lg:flex-col">
          {LINKS.map((link) => (
            <li key={link.to}>
              <NavLink
                to={link.to}
                end={link.end}
                className={({ isActive }) =>
                  `${ITEM} ${isActive ? 'border-gold text-gold' : 'border-transparent text-ink-muted hover:text-ink'}`
                }
              >
                {link.label}
              </NavLink>
            </li>
          ))}
          <li>
            <button
              type="button"
              onClick={handleSignOut}
              disabled={busy}
              className={`${ITEM} border-transparent text-ink-muted hover:text-ink disabled:opacity-60`}
            >
              Sign out
            </button>
          </li>
        </ul>
      </nav>
      {failed && (
        <p role="alert" className="text-sm text-crimson">
          Sign out failed. Try again.
        </p>
      )}
    </aside>
  );
}
