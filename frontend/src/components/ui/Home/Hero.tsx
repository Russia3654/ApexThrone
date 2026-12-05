import LinkButton from '../Links/LinkButton';
import stage from '../../../assets/art/photo-stage.jpg';
import logo from '../../../assets/art/logo-192.png';

export default function Hero() {
  return (
    <section className="relative flex min-h-[75vh] items-center overflow-hidden bg-surface px-6 py-16 md:px-[6vw]">
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: `url(${stage})` }}
      />
      {/* dark overlay: keeps the text readable and hides photo details */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-bg via-bg/80 to-bg/40"
      />
      <div className="relative flex max-w-2xl flex-col items-start gap-6">
        <p className="font-display text-sm font-bold uppercase tracking-[0.4em] text-cyan">
          University esports
        </p>
        <h1 className="text-5xl font-bold leading-none md:text-8xl">
          Claim the <span className="block text-gold">Apex Throne</span>
        </h1>
        <p className="max-w-xl text-lg text-ink-muted md:text-xl">
          Build your team, compete against other students and take the crown.
        </p>
        <div className="flex flex-wrap gap-4">
          <LinkButton to="/tournaments">View tournaments</LinkButton>
          <LinkButton to="/rules" variant="danger">
            Read the rules
          </LinkButton>
        </div>
      </div>
      <img
        src={logo}
        alt=""
        className="absolute right-[7vw] top-1/2 hidden w-[min(30vw,320px)] -translate-y-1/2 drop-shadow-[0_0_40px_rgba(232,184,74,0.35)] md:block"
      />
    </section>
  );
}
