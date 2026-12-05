import { ReactNode } from 'react';
import stage from '../../../assets/art/photo-stage.jpg';

type WelcomeBannerProps = {
  username: string;
  children: ReactNode;
};

export default function WelcomeBanner({ username, children }: WelcomeBannerProps) {
  return (
    <header
      className="cut-corners relative flex flex-wrap items-center gap-4 overflow-hidden bg-surface bg-cover bg-center p-6"
      style={{ backgroundImage: `url(${stage})` }}
    >
      {/* dark overlay: keeps the text readable and hides photo details */}
      <div className="absolute inset-0 bg-gradient-to-r from-bg/95 to-bg/70" aria-hidden />
      <div
        className="relative grid h-14 w-14 place-items-center bg-gold font-display text-2xl font-bold uppercase text-bg"
        aria-hidden
      >
        {username.charAt(0)}
      </div>
      <div className="relative">
        <h1 className="font-display text-3xl font-bold uppercase tracking-widest text-gold">
          Dashboard
        </h1>
        <p className="text-ink-muted">{`Welcome, ${username}`}</p>
      </div>
      <div className="relative ml-auto">{children}</div>
    </header>
  );
}
