type PaginationProps = {
  page: number;
  pages: number;
  onChange: (page: number) => void;
};

const BUTTON =
  'px-4 py-1.5 font-display text-sm font-bold uppercase tracking-wider ring-1 ring-white/30 hover:text-gold hover:ring-gold disabled:opacity-40 disabled:hover:text-ink disabled:hover:ring-white/30 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold';

// Nothing to show when everything fits on one page.
export default function Pagination({ page, pages, onChange }: PaginationProps) {
  if (pages <= 1) return null;

  return (
    <nav aria-label="Pagination" className="flex items-center justify-end gap-4">
      <button
        type="button"
        className={BUTTON}
        disabled={page <= 1}
        onClick={() => onChange(page - 1)}
      >
        Previous
      </button>
      <span
        className="text-sm text-ink-muted"
        aria-live="polite"
      >{`Page ${page} of ${pages}`}</span>
      <button
        type="button"
        className={BUTTON}
        disabled={page >= pages}
        onClick={() => onChange(page + 1)}
      >
        Next
      </button>
    </nav>
  );
}
