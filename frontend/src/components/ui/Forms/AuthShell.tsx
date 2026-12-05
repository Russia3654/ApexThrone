import { ReactNode } from 'react';
import logo from '../../../assets/art/logo-128.png';
import dimRoom from '../../../assets/art/photo-dim-room.jpg';

// Two columns from lg: a photo panel on the left, the form on the right.
// Below lg only the form shows.
export default function AuthShell({ children }: { children: ReactNode }) {
  return (
    <section className="cut-corners relative grid overflow-hidden bg-surface lg:grid-cols-2">
      <div
        className="absolute inset-x-0 top-0 z-10 h-1 bg-gradient-to-r from-gold to-crimson"
        aria-hidden
      />
      {/* purely decorative: the photo and the tagline */}
      <aside
        aria-hidden
        className="relative hidden flex-col justify-end bg-cover bg-center p-12 lg:flex"
        style={{ backgroundImage: `url(${dimRoom})` }}
      >
        <div className="absolute inset-0 bg-gradient-to-t from-bg to-bg/40" />
        <div className="relative space-y-4">
          <img src={logo} alt="" className="h-20 w-auto" />
          <p className="font-display text-5xl font-bold uppercase leading-none tracking-wider">
            Take the <span className="text-gold">throne</span>
          </p>
          <p className="max-w-sm text-ink-muted">
            Build your team, invite your players and enter the university tournaments.
          </p>
        </div>
      </aside>
      <div className="flex items-center justify-center px-6 py-12">{children}</div>
    </section>
  );
}
