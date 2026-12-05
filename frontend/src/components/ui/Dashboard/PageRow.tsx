import RowActions from './RowActions';
import { AdminPage } from '../../../types/api';

const CELL = 'px-4 py-3';

export default function PageRow({ page }: { page: AdminPage }) {
  const isCore = page.parent_ID === null;
  const base = `/admin/pages/${page.id}`;

  return (
    <tr className="border-t border-surface-2 hover:bg-surface">
      <th scope="row" className={`${CELL} font-normal ${isCore ? '' : 'pl-10 text-ink-muted'}`}>
        {!isCore && (
          <span aria-hidden="true" className="mr-2 text-gold">
            ↳
          </span>
        )}
        {page.menu_name}
        {isCore && (
          <span className="ml-3 bg-white/10 px-2 py-0.5 font-display text-xs font-bold uppercase tracking-widest text-ink-muted">
            Core
          </span>
        )}
      </th>
      <td className={CELL}>{isCore ? 'Core page' : 'Subpage'}</td>
      <td className={CELL}>{page.position}</td>
      <td className={CELL}>{page.visible ? 'Yes' : 'No'}</td>
      <td className={CELL}>{page.status}</td>
      <td className={CELL}>
        <RowActions
          name={page.menu_name}
          viewTo={base}
          editTo={`${base}/edit`}
          deleteTo={isCore ? undefined : `${base}/delete`}
        />
      </td>
    </tr>
  );
}
