import DataTable from '../../../../components/ui/Dashboard/DataTable';
import StateMessage from '../../../../components/ui/Content/StateMessage';
import PageHeader from '../../../../components/ui/Dashboard/PageHeader';
import SubjectRow from '../../../../components/ui/Dashboard/SubjectRow';
import LinkButton from '../../../../components/ui/Links/LinkButton';
import Pagination from '../../../../components/ui/Dashboard/Pagination';
import { usePagination } from '../../../../hooks/usePagination';
import { useAdminSubjects } from '../../../../hooks/useAdminSubjects';

const COLUMNS = ['Name', 'Page', 'Position', 'Visible', 'Status', 'Actions'];

const SubjectList = () => {
  const state = useAdminSubjects();
  const paging = usePagination(state.status === 'ready' ? state.items : []);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Subjects"
        backLink={{ to: '/admin', label: 'Back to Dashboard' }}
        actions={<LinkButton to="/admin/subjects/SubjectNew">Add Subject</LinkButton>}
      />
      {state.status === 'loading' && <StateMessage kind="loading" label="Loading subjects..." />}
      {state.status === 'error' && <StateMessage kind="error" message={state.message} />}
      {state.status === 'ready' && state.items.length === 0 && (
        <StateMessage kind="empty" title="No subjects yet" />
      )}
      {state.status === 'ready' && state.items.length > 0 && (
        <DataTable label="Subjects" columns={COLUMNS}>
          {paging.rows.map((item) => (
            <SubjectRow key={item.subject.id} item={item} />
          ))}
        </DataTable>
      )}
      <Pagination page={paging.page} pages={paging.pages} onChange={paging.goTo} />
    </div>
  );
};

export default SubjectList;
