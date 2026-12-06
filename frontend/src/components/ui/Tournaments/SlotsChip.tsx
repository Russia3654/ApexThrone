import { slotsLevel } from '../../../utils/slots';

const LABELS = { open: 'Open', almost: 'Almost full', full: 'Full' };
const COLORS = {
  open: 'bg-cyan/15 text-cyan',
  almost: 'bg-crimson/20 text-crimson',
  full: 'bg-crimson/20 text-crimson',
};

type SlotsChipProps = { registered: number; max: number; finished?: boolean };

export default function SlotsChip({ registered, max, finished = false }: SlotsChipProps) {
  const level = slotsLevel(registered, max);
  // a tournament that is over is no longer "open": it shows a neutral "Finished"
  const label = finished ? 'Finished' : LABELS[level];
  const color = finished ? 'bg-surface-2 text-ink-muted' : COLORS[level];

  return (
    <span
      className={`inline-block px-2.5 py-0.5 font-display text-xs font-bold uppercase tracking-widest ${color}`}
    >
      {label}
    </span>
  );
}
