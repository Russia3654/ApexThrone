type TickerProps = { names: string[] };

// Slow strip of game names. Hidden from screen readers (decoration) and still for reduced motion.
export default function Ticker({ names }: TickerProps) {
  if (names.length === 0) {
    return null;
  }
  const loop = [...names, ...names, ...names, ...names];
  return (
    <div aria-hidden="true" className="overflow-hidden border-y border-white/10 bg-surface/60">
      <div className="flex w-max animate-ticker gap-14 whitespace-nowrap py-4 font-display text-2xl font-bold uppercase tracking-[0.3em] motion-reduce:animate-none">
        {loop.map((name, index) => (
          <span key={index} className={index % 3 === 0 ? 'text-gold' : 'text-white/30'}>
            {name}
          </span>
        ))}
      </div>
    </div>
  );
}
