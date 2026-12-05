import AdminSummary from '../../../components/ui/Dashboard/AdminSummary';
import LinkButton from '../../../components/ui/Links/LinkButton';
import { useAdminSummary } from '../../../hooks/useAdminSummary';

const AdminMenuPage = () => {
  const summary = useAdminSummary();

  return (
    <div className="flex flex-col gap-8">
      <h1 className="font-display text-3xl font-bold uppercase tracking-widest">
        Admin <span className="text-gold">dashboard</span>
      </h1>
      <AdminSummary state={summary} />
      <nav aria-label="Shortcuts" className="flex flex-wrap gap-4">
        <LinkButton to="/admin/teams">Review teams</LinkButton>
        <LinkButton to="/admin/tournaments">Manage tournaments</LinkButton>
        <LinkButton to="/admin/pages">Edit pages</LinkButton>
        <LinkButton to="/admin/subjects">Edit subjects</LinkButton>
      </nav>
    </div>
  );
};

export default AdminMenuPage;
