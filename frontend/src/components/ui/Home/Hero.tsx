import LinkButton from '../Links/LinkButton';
import heroBg from '../../../assets/hero-bg.svg';

export default function Hero() {
  return (
    <section className="relative flex min-h-[75vh] flex-col items-center justify-center gap-6 bg-surface px-6 py-16 text-center">
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: `url(${heroBg})` }}
      />
      <p className="relative font-display text-sm font-bold uppercase tracking-[0.4em] text-cyan">
        University esports
      </p>
      <h1 className="relative text-5xl font-bold leading-none md:text-8xl">
        Claim the <span className="block text-gold">Apex Throne</span>
      </h1>
      <p className="relative max-w-xl text-lg text-ink-muted md:text-xl">
        Build your team, compete against other students and take the crown.
      </p>
      <div className="relative flex flex-wrap justify-center gap-4">
        <LinkButton to="/tournaments">View tournaments</LinkButton>
        <LinkButton to="/rules" variant="danger">
          Read the rules
        </LinkButton>
      </div>
    </section>
  );
}
