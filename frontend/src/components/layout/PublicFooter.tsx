import { Link } from 'react-router-dom';
import logo from '../../assets/art/logo-128.png';
import { NavItem } from '../../types/ui';

type PublicFooterProps = {
  links: NavItem[];
};

const LINK =
  'text-ink-muted hover:text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold';

export default function PublicFooter({ links }: PublicFooterProps) {
  return (
    <footer className="border-t border-white/10 bg-surface/90 px-6 pb-7 pt-14">
      <div className="mx-auto grid max-w-6xl gap-8 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <div className="flex items-center gap-3">
            <img src={logo} alt="" className="h-12 w-auto" />
            <span className="font-display text-2xl font-bold uppercase tracking-widest text-gold">
              ApexThrone
            </span>
          </div>
          <p className="mt-3 max-w-xs text-ink-muted">
            The university esports league. Build a team, enter tournaments, take the throne.
          </p>
        </div>
        <nav aria-label="Footer">
          <h2 className="mb-3 text-sm tracking-widest text-gold">Explore</h2>
          <ul className="space-y-2">
            {links.map((link) => (
              <li key={link.to}>
                <Link className={LINK} to={link.to}>
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label="Account">
          <h2 className="mb-3 text-sm tracking-widest text-gold">Account</h2>
          <ul className="space-y-2">
            <li>
              <Link className={LINK} to="/login">
                Sign in
              </Link>
            </li>
            <li>
              <Link className={LINK} to="/register">
                Create an account
              </Link>
            </li>
          </ul>
        </nav>
      </div>
      <div className="mx-auto mt-8 flex max-w-6xl flex-wrap justify-between gap-2 border-t border-white/10 pt-4 text-sm text-ink-muted">
        <span>&copy; 2026 ApexThrone. All rights reserved.</span>
        <span className="max-w-md sm:text-right">
          Photos: Unsplash. Game art &copy; Riot Games, Epic Games, Valve. Used for a non-commercial
          university project.
        </span>
      </div>
    </footer>
  );
}
