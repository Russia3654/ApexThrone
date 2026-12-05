import { slotsLevel } from '../../../utils/slots';

type SlotsBarProps = { registered: number; max: number };

export default function SlotsBar({ registered, max }: SlotsBarProps) {
  const percent = Math.min(100, Math.round((registered / max) * 100));
  const level = slotsLevel(registered, max);

  return (
    <div aria-hidden="true" className="h-1.5 w-full bg-surface-2">
      <div
        className={`h-full ${level === 'open' ? 'bg-cyan' : 'bg-crimson'}`}
        style={{ width: `${percent}%` }}
      />
    </div>
  );
}
