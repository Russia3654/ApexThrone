import { ChangeEvent, FormEvent } from 'react';
import { AdminPage } from '../../../types/api';
import { PageFormValues } from '../../../types/forms';
import ErrorBanner from '../Dashboard/ErrorBanner';
import FormCard from '../Dashboard/FormCard';
import Button from '../Buttons/Button';
import CheckboxField from './CheckboxField';
import SelectField from './SelectField';
import TextField from './TextField';

type PageFormProps = {
  onCancel: () => void;
  values: PageFormValues;
  corePages: AdminPage[];
  isCore: boolean;
  error: string | null;
  saving: boolean;
  onChange: (event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
};

export default function PageForm(props: PageFormProps) {
  const { values, corePages, isCore, error, saving, onChange, onSubmit, onCancel } = props;
  const parents = corePages.map((page) => ({ value: String(page.id), label: page.menu_name }));

  return (
    <FormCard>
      <form onSubmit={onSubmit} className="grid gap-4 sm:grid-cols-2">
        {error && (
          <div className="sm:col-span-2">
            <ErrorBanner message={error} />
          </div>
        )}
        {!isCore && (
          <SelectField
            label="Parent page"
            name="parent_ID"
            value={values.parent_ID}
            onChange={onChange}
            options={parents}
          />
        )}
        <TextField
          label="Menu name"
          name="menu_name"
          value={values.menu_name}
          onChange={onChange}
          maxLength={isCore ? 20 : 100}
        />
        <TextField
          label="Slug (lowercase, digits, hyphens)"
          name="slug"
          value={values.slug}
          onChange={onChange}
          maxLength={100}
          disabled={isCore}
        />
        <TextField
          label="Position"
          name="position"
          type="number"
          value={values.position}
          onChange={onChange}
        />
        <TextField
          label="Maximum subjects"
          name="max_element"
          type="number"
          value={values.max_element}
          onChange={onChange}
        />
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
