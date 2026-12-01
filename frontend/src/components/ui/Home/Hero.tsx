import LinkButton from '../Links/LinkButton';

export default function Hero() {
  return (
    <section className="space-y-6 py-12 text-center">
      <h1 className="font-display text-5xl font-bold uppercase tracking-widest md:text-7xl">
        Claim the <span className="text-gold">Apex Throne</span>
      </h1>
      <p className="mx-auto max-w-xl text-lg text-ink-muted">
        University esports: build your team, compete, and take the crown.
      </p>
      <div className="flex flex-wrap justify-center gap-4">
        <LinkButton to="/tournaments">View tournaments</LinkButton>
        <LinkButton to="/rules" variant="danger">
          Read the rules
        </LinkButton>
      </div>
    </section>
  );
}
