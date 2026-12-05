import { useNavigate, useParams } from 'react-router-dom';
import { deleteSubject } from '../../../../api/adminSubjectsApi';
import Button from '../../../../components/ui/Buttons/Button';
import ErrorBanner from '../../../../components/ui/Dashboard/ErrorBanner';
import FormCard from '../../../../components/ui/Dashboard/FormCard';
import LinkButton from '../../../../components/ui/Links/LinkButton';
import PageHeader from '../../../../components/ui/Dashboard/PageHeader';
import { useAdminSubject } from '../../../../hooks/useAdminSubject';
import { useDeleteAction } from '../../../../hooks/useDeleteAction';

const SubjectDelete = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const state = useAdminSubject(Number(id));
  const { deleting, error, handleDelete } = useDeleteAction(
    () => deleteSubject(Number(id)),
    () => navigate('/admin/subjects'),
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Delete Subject"
        backLink={{ to: '/admin/subjects', label: 'Back to Subject List' }}
      />
      {state.status === 'loading' && <p role="status">Loading...</p>}
      {state.status === 'error' && (
        <p role="alert" className="text-crimson">
          {state.message}
        </p>
      )}
      {state.status === 'ready' && (
        <FormCard tone="danger">
          <div className="space-y-4">
            <h2 className="text-2xl font-bold">{`Delete "${state.item.subject.menu_name}"?`}</h2>
            <p>
              This subject will be removed from its page. <strong>This cannot be undone.</strong>
            </p>
            {error && <ErrorBanner message={error} />}
            <div className="flex gap-3">
              <Button variant="danger" onClick={handleDelete} disabled={deleting}>
                {deleting ? 'Deleting...' : 'Yes, delete'}
              </Button>
              <LinkButton to="/admin/subjects" variant="primaryOutline">
                Cancel
              </LinkButton>
            </div>
          </div>
        </FormCard>
      )}
    </div>
  );
};

export default SubjectDelete;
