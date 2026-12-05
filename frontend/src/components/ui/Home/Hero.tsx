import LinkButton from '../Links/LinkButton';
import stage from '../../../assets/art/photo-stage.jpg';

const STATS = [
  { value: '5', label: 'Games' },
  { value: '16', label: 'Teams per cup' },
  { value: 'Free', label: 'To enter' },
  { value: 'Weekly', label: 'Matches' },
];

export default function Hero() {
  return (
    <section className="relative flex min-h-[92vh] flex-col justify-center overflow-hidden bg-surface px-6 pb-12 pt-20 md:px-[6vw] md:pb-44">
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: `url(${stage})` }}
      />
      {/* dark overlays: keep the text readable and fade the photo into the page */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-bg via-bg/70 to-bg/25"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-bg to-transparent"
      />
      <div className="relative mx-auto flex w-full max-w-6xl flex-col items-start gap-6">
        <p className="flex items-center gap-4 font-display text-sm font-bold uppercase tracking-[0.4em] text-cyan before:h-px before:w-10 before:bg-cyan">
          University esports league
        </p>
        <h1 className="text-6xl font-bold leading-[0.9] md:text-9xl">
          Claim the{' '}
          <span className="block bg-gradient-to-b from-gold-light via-gold to-gold/70 bg-clip-text text-transparent">
            Apex Throne
          </span>
        </h1>
        <p className="max-w-xl text-lg text-ink-muted md:text-xl">
          Build your team, enter tournaments and fight for the crown. Free for every student.
        </p>
        <div className="flex flex-wrap gap-4">
          <LinkButton to="/tournaments">View tournaments</LinkButton>
          <LinkButton to="/rules" variant="primaryOutline">
            Read the rules
          </LinkButton>
        </div>
      </div>
      <dl className="cut-corners relative mx-auto mt-10 grid w-full max-w-6xl grid-cols-2 border border-white/10 bg-surface/70 backdrop-blur md:absolute md:inset-x-6 md:bottom-12 md:mt-0 md:grid-cols-4">
        {STATS.map((stat) => (
          <div
            key={stat.label}
            className="px-6 py-4 md:border-r md:border-white/10 md:last:border-0"
          >
            <dd className="font-display text-4xl font-bold leading-none text-gold">{stat.value}</dd>
            <dt className="text-sm uppercase tracking-widest text-ink-muted">{stat.label}</dt>
          </div>
        ))}
      </dl>
    </section>
  );
}
