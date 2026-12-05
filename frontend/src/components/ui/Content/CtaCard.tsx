import LinkButton from '../Links/LinkButton';

type CtaCardProps = {
  to: string;
  label: string;
};

export default function CtaCard({ to, label }: CtaCardProps) {
  return (
    <aside className="cut-corners flex flex-col items-start justify-between gap-4 bg-gradient-to-br from-gold/20 to-crimson/15 p-8 ring-1 ring-gold/25 sm:flex-row sm:items-center">
      <div>
        <h2 className="font-display text-2xl font-bold uppercase tracking-wider">
          Ready to <span className="text-gold">compete?</span>
        </h2>
        <p className="mt-1 text-ink-muted">Create a team and register for the next tournament.</p>
      </div>
      <LinkButton to={to}>{label}</LinkButton>
    </aside>
  );
}
