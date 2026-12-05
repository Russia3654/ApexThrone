type StatCardProps = {
  value: number;
  label: string;
  tone?: 'gold' | 'crimson' | 'cyan';
};

const TOP_BORDER = { gold: 'border-gold', crimson: 'border-crimson', cyan: 'border-cyan' };

export default function StatCard({ value, label, tone = 'gold' }: StatCardProps) {
  return (
    <div className={`cut-corners border-t-4 bg-surface p-4 ${TOP_BORDER[tone]}`}>
      <p className="font-display text-4xl font-bold text-gold">{value}</p>
      <p className="text-sm text-ink-muted">{label}</p>
    </div>
  );
}
