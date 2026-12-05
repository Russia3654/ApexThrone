import { ChangeEvent, FormEvent } from 'react';
import { SubjectFormValues } from '../../../types/forms';
import ErrorBanner from '../Dashboard/ErrorBanner';
import FormCard from '../Dashboard/FormCard';
import Button from '../Buttons/Button';
import CheckboxField from './CheckboxField';
import SelectField from './SelectField';
import TextAreaField from './TextAreaField';
import TextField from './TextField';

type SubjectFormProps = {
  onCancel: () => void;
  values: SubjectFormValues;
  pageOptions: { value: string; label: string }[];
  error: string | null;
  saving: boolean;
  onChange: (
    event: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>,
  ) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
};

export default function SubjectForm(props: SubjectFormProps) {
  const { values, pageOptions, error, saving, onChange, onSubmit, onCancel } = props;

  return (
    <FormCard>
      <form onSubmit={onSubmit} className="grid gap-4 sm:grid-cols-2">
        {error && (
          <div className="sm:col-span-2">
            <ErrorBanner message={error} />
          </div>
        )}
        <SelectField
          label="Page"
          name="page_ID"
          value={values.page_ID}
          onChange={onChange}
          options={pageOptions}
        />
        <TextField
          label="Section name"
          name="menu_name"
          value={values.menu_name}
          onChange={onChange}
          maxLength={100}
        />
        <TextField
          label="Position"
          name="position"
          type="number"
          value={values.position}
          onChange={onChange}
        />
        <div className="sm:col-span-2">
          <TextAreaField
            label="Content"
            name="content"
            value={values.content}
            onChange={onChange}
          />
        </div>
        <SelectField
          label="Status"
          name="status"
          value={values.status}
          onChange={onChange}
          options={['draft', 'published', 'archived']}
        />
        <div className="sm:col-span-2">
          <CheckboxField
            label="Visible"
            name="visible"
            checked={values.visible}
            onChange={onChange}
          />
        </div>

        <div className="sm:col-span-2">
          <div className="flex gap-3">
            <Button type="submit" disabled={saving}>
              {saving ? 'Saving...' : 'Save'}
            </Button>
            <Button variant="primaryOutline" onClick={onCancel}>
              Cancel
            </Button>
          </div>
        </div>
      </form>
    </FormCard>
  );
}
