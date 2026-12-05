import { Outlet, useLocation } from 'react-router-dom';
import { useMenu } from '../../hooks/useMenu';
import { useAccountLink } from '../../hooks/useAccountLink';
import PublicFooter from './PublicFooter';
import PublicNavbar from './PublicNavbar';

export default function PublicLayout() {
  const { links, status } = useMenu();
  const account = useAccountLink();
  // the user area has its own sidebar and no footer
  const inUserArea = useLocation().pathname.startsWith('/dashboard');

  return (
    <div className="flex min-h-screen flex-col text-ink">
      <PublicNavbar links={links} account={account} />
      {status === 'loading' && (
        <p role="status" className="sr-only">
          Loading menu
        </p>
      )}
      {status === 'error' && (
        <p role="alert" className="px-6 py-2 text-center text-sm text-crimson">
          The menu could not be loaded. Please reload the page.
        </p>
      )}
      <main className="w-full flex-1">
        <Outlet />
      </main>
      {!inUserArea && <PublicFooter links={links} />}
    </div>
  );
}
