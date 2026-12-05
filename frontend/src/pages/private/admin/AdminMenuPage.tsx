import AdminSummary from '../../../components/ui/Dashboard/AdminSummary';
import ErrorBanner from '../../../components/ui/Dashboard/ErrorBanner';
import PendingTeams from '../../../components/ui/Dashboard/PendingTeams';
import LinkButton from '../../../components/ui/Links/LinkButton';
import { summarize } from '../../../hooks/useAdminSummary';
import { useAdminTeams } from '../../../hooks/useAdminTeams';

const AdminMenuPage = () => {
  const { state, busyId, actionError, decide } = useAdminTeams();

  return (
    <div className="flex flex-col gap-8">
      <h1 className="font-display text-3xl font-bold uppercase tracking-widest">
        Admin <span className="text-gold">dashboard</span>
      </h1>
      <AdminSummary state={summarize(state)} />
      {actionError && <ErrorBanner message={actionError} />}
      <PendingTeams state={state} busyId={busyId} onDecide={decide} />
      <nav aria-label="Shortcuts" className="flex flex-wrap gap-4">
        <LinkButton to="/admin/tournaments" variant="primaryOutline">
          Manage tournaments
        </LinkButton>
        <LinkButton to="/admin/pages" variant="primaryOutline">
          Edit pages
        </LinkButton>
        <LinkButton to="/admin/subjects" variant="primaryOutline">
          Edit subjects
        </LinkButton>
      </nav>
    </div>
  );
};

export default AdminMenuPage;
