import { slotsLevel } from '../../../utils/slots';

const LABELS = { open: 'Open', almost: 'Almost full', full: 'Full' };
const COLORS = {
  open: 'bg-cyan/15 text-cyan',
  almost: 'bg-crimson/20 text-crimson',
  full: 'bg-crimson/20 text-crimson',
};

export default function SlotsChip({ registered, max }: { registered: number; max: number }) {
  const level = slotsLevel(registered, max);

  return (
    <span
      className={`inline-block px-2.5 py-0.5 font-display text-xs font-bold uppercase tracking-widest ${COLORS[level]}`}
    >
      {LABELS[level]}
    </span>
  );
}
