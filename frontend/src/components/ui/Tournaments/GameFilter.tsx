type GameFilterProps = {
  games: string[];
  selected: string | null;
  onSelect: (game: string | null) => void;
};

const PILL =
  'px-4 py-2 font-display uppercase tracking-widest ring-1 ring-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold';

export default function GameFilter({ games, selected, onSelect }: GameFilterProps) {
  const options: (string | null)[] = [null, ...games];

  return (
    <div role="group" aria-label="Filter by game" className="flex flex-wrap gap-3">
      {options.map((game) => (
        <button
          key={game ?? 'all'}
          type="button"
          aria-pressed={selected === game}
          onClick={() => onSelect(game)}
          className={`${PILL} ${selected === game ? 'bg-gold text-bg' : 'bg-surface text-ink-muted hover:text-gold'}`}
        >
          {game ?? 'All games'}
        </button>
      ))}
    </div>
  );
}
