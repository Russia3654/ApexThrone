import { useCountdown } from '../../../hooks/useCountdown';

function Unit({ value, label }: { value: number; label: string }) {
  return (
    <div className="flex flex-col items-center">
      <span className="font-display text-3xl font-bold text-gold">
        {String(value).padStart(2, '0')}
      </span>
      <span className="text-xs uppercase tracking-widest text-ink-muted">{label}</span>
    </div>
  );
}

export default function Countdown({ startDate }: { startDate: string }) {
  const left = useCountdown(startDate);
  // all zeros means the start day has begun (the hook never goes below zero)
  const begun = left.days + left.hours + left.minutes + left.seconds === 0;

  return (
    <section className="cut-corners flex flex-col gap-3 border-t-2 border-gold bg-surface p-6">
      <h2 className="font-display text-xl font-bold uppercase text-gold">Starts in</h2>
      {/* role=timer is not read out every second, unlike a live region */}
      {begun ? (
        <p role="timer">Starts today</p>
      ) : (
        <div role="timer" className="grid grid-cols-4 gap-2 text-center">
          <Unit value={left.days} label="Days" />
          <Unit value={left.hours} label="Hours" />
          <Unit value={left.minutes} label="Min" />
          <Unit value={left.seconds} label="Sec" />
        </div>
      )}
    </section>
  );
}
