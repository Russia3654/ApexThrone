import { Link } from 'react-router-dom';

// Small cut-corner buttons, like Approve and Reject: gold for Edit (the main action),
// light outline for View, crimson outline for Delete. Order in a row: View, Edit, Delete.
const ACTION =
  'inline-block cut-corners border-2 px-4 py-1.5 font-display text-sm font-bold uppercase tracking-wider focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan';
const VIEW = `${ACTION} border-white/30 text-ink hover:border-gold hover:text-gold`;
const EDIT = `${ACTION} border-gold bg-gold text-bg hover:shadow-glow-gold`;
const DANGER = `${ACTION} border-crimson text-ink hover:bg-crimson/20`;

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
        <Link className={VIEW} to={viewTo} aria-label={`View ${name}`}>
          View
        </Link>
      )}
      <Link className={EDIT} to={editTo} aria-label={`Edit ${name}`}>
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
