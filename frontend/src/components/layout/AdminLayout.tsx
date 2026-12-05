import { NavLink, Outlet } from 'react-router-dom';
import AdminUserMenu from './AdminUserMenu';
import BackLink from '../ui/Links/BackLink';
import logo from '../../assets/art/logo-128.png';

type LinksType = {
  to: string;
  label: string;
  end: boolean;
  icon: string;
};

// one 24x24 line icon per link
const ICONS = {
  grid: 'M4 4h7v7H4z M13 4h7v7h-7z M4 13h7v7H4z M13 13h7v7h-7z',
  lines: 'M4 6h16 M4 12h16 M4 18h10',
  page: 'M6 3h9l4 4v14H6z M14 3v5h5',
  people:
    'M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6z M3 20c0-3 3-5 6-5s6 2 6 5 M17 11a2.5 2.5 0 1 0 0-5 M18 15c2 .5 3 2 3 4',
  trophy: 'M8 4h8v5a4 4 0 0 1-8 0z M8 6H4v1a3 3 0 0 0 4 3 M16 6h4v1a3 3 0 0 1-4 3 M12 13v4 M8 20h8',
};

const base =
  'flex items-center gap-3 px-6 py-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold';
const inactiveClassName = 'text-ink-muted hover:bg-surface-2 hover:text-ink';
const activeClassName = 'border-l-2 border-gold bg-surface-2 text-gold';

const links: LinksType[] = [
  { to: '/admin', label: 'Dashboard', end: true, icon: ICONS.grid },
  { to: '/admin/subjects', label: 'Subjects', end: false, icon: ICONS.lines },
  { to: '/admin/pages', label: 'Pages', end: false, icon: ICONS.page },
  { to: '/admin/teams', label: 'Teams', end: false, icon: ICONS.people },
  { to: '/admin/tournaments', label: 'Tournaments', end: false, icon: ICONS.trophy },
];

const AdminLayout = () => {
  return (
    <div className="flex min-h-screen flex-col bg-bg text-ink md:flex-row">
      <aside className="w-full shrink-0 border-b border-surface-2 bg-surface md:w-64 md:border-b-0 md:border-r">
        <p className="flex items-center gap-3 px-6 py-5 font-display text-2xl font-bold uppercase tracking-widest text-gold">
          <img src={logo} alt="" className="h-9" />
          ApexThrone
        </p>
        <nav aria-label="Admin navigation">
          {links.map((link) => (
            <NavLink
              key={link.to}
              className={({ isActive }) =>
                `${base} ${isActive ? activeClassName : inactiveClassName}`
              }
              to={link.to}
              end={link.end}
            >
              <svg
                viewBox="0 0 24 24"
                className="h-5 w-5 shrink-0"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d={link.icon} />
              </svg>
              {link.label}
            </NavLink>
          ))}
        </nav>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-surface-2 bg-surface px-6 py-5">
          ApexThrone Admin
          <div className="flex items-center gap-6">
            <BackLink to="/">View site</BackLink>
            <AdminUserMenu />
          </div>
        </header>
        <main className="flex-1 p-6">
          <Outlet />
        </main>
        <footer className="border-t border-surface-2 px-6 py-4 text-sm text-ink-muted">
          &copy; 2026 ApexThrone. All rights reserved.
        </footer>
      </div>
    </div>
  );
};

export default AdminLayout;
