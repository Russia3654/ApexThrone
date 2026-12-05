type StatusChipProps = {
  status: 'approved' | 'published' | 'pending' | 'draft' | 'rejected';
  children: string;
};

const COLORS: Record<StatusChipProps['status'], string> = {
  approved: 'bg-cyan/15 text-cyan',
  published: 'bg-cyan/15 text-cyan',
  pending: 'bg-gold/20 text-gold',
  draft: 'bg-gold/20 text-gold',
  rejected: 'bg-crimson/20 text-crimson',
};

export default function StatusChip({ status, children }: StatusChipProps) {
  return (
    <span
      className={`inline-block px-2.5 py-0.5 font-display text-xs font-bold uppercase tracking-widest ${COLORS[status]}`}
    >
      {children}
    </span>
  );
}
