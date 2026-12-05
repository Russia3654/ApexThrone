import { ReactNode } from 'react';
import dimRoom from '../../../assets/art/photo-dim-room.jpg';

export default function AuthShell({ children }: { children: ReactNode }) {
  return (
    <section
      className="cut-corners relative grid place-items-center bg-surface bg-cover bg-center px-4 py-10"
      style={{ backgroundImage: `url(${dimRoom})` }}
    >
      {/* dark overlay: keeps the form readable and hides photo details */}
      <div className="absolute inset-0 bg-gradient-to-b from-bg/80 to-bg/95" aria-hidden />
      <div className="relative w-full">{children}</div>
    </section>
  );
}
