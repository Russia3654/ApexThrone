import { useNavigate, useParams } from 'react-router-dom';
import Button from '../../../../components/ui/Buttons/Button';
import ErrorBanner from '../../../../components/ui/Dashboard/ErrorBanner';
import FormCard from '../../../../components/ui/Dashboard/FormCard';
import LinkButton from '../../../../components/ui/Links/LinkButton';
import PageHeader from '../../../../components/ui/Dashboard/PageHeader';
import { useAdminPage } from '../../../../hooks/useAdminPage';
import { deletePage } from '../../../../api/adminPagesApi';
import { useDeleteAction } from '../../../../hooks/useDeleteAction';

export default function PageDelete() {
  const { id } = useParams();
  const navigate = useNavigate();
  const state = useAdminPage(Number(id));
  const { deleting, error, handleDelete } = useDeleteAction(
    () => deletePage(Number(id)),
    () => navigate('/admin/pages'),
  );

  return (
    <div className="space-y-6">
      <PageHeader title="Delete Page" backLink={{ to: '/admin/pages', label: 'Back to Pages' }} />
      {state.status === 'loading' && <p role="status">Loading...</p>}
      {state.status === 'error' && (
        <p role="alert" className="text-crimson">
          {state.message}
        </p>
      )}
      {state.status === 'ready' && (
        <FormCard tone="danger">
          {state.page.parent_ID === null ? (
            <p>Core pages cannot be deleted.</p>
          ) : (
            <div className="space-y-4">
              <h2 className="text-2xl font-bold">{`Delete "${state.page.menu_name}"?`}</h2>
              <p>
                All of its subjects are deleted too. <strong>This cannot be undone.</strong>
              </p>
              {error && <ErrorBanner message={error} />}
              <div className="flex gap-3">
                <Button variant="danger" onClick={handleDelete} disabled={deleting}>
                  {deleting ? 'Deleting...' : 'Yes, delete'}
                </Button>
                <LinkButton to="/admin/pages" variant="primaryOutline">
                  Cancel
                </LinkButton>
              </div>
            </div>
          )}
        </FormCard>
      )}
    </div>
  );
}
