import { Link } from 'react-router-dom';

// Small buttons, one rule everywhere: neutral outline for View and Edit,
// crimson outline for Delete. Order in a row: View, Edit, Delete.
const ACTION =
  'inline-block px-4 py-1.5 font-display text-sm font-bold uppercase tracking-wider ring-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold';
const NEUTRAL = `${ACTION} text-ink ring-surface-2 hover:bg-surface-2`;
const DANGER = `${ACTION} text-crimson ring-crimson/60 hover:bg-crimson/10`;

type RowActionsProps = {
  name: string;
  viewTo?: string;
  editTo: string;
  deleteTo?: string;
};

export default function RowActions({ name, viewTo, editTo, deleteTo }: RowActionsProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {viewTo && (
        <Link className={NEUTRAL} to={viewTo} aria-label={`View ${name}`}>
          View
        </Link>
      )}
      <Link className={NEUTRAL} to={editTo} aria-label={`Edit ${name}`}>
        Edit
      </Link>
      {deleteTo && (
        <Link className={DANGER} to={deleteTo} aria-label={`Delete ${name}`}>
          Delete
        </Link>
      )}
    </div>
  );
}
