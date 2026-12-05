import { Link } from 'react-router-dom';
import { MenuItem } from '../../../types/api';

type SubpageListProps = {
  subpages: MenuItem[];
};

export default function SubpageList({ subpages }: SubpageListProps) {
  return (
    <nav aria-label="Subpages">
      <ul className="flex flex-wrap gap-3">
        {subpages.map((item) => (
          <li key={item.slug}>
            <Link
              className="inline-block bg-surface px-4 py-2 font-display uppercase tracking-widest text-ink-muted ring-1 ring-white/10 hover:text-gold hover:ring-gold/40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold"
              to={`/${item.slug}`}
            >
              {item.menu_name}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
