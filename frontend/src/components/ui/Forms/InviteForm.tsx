import { useInviteForm } from '../../../hooks/useInviteForm';
import Button from '../Buttons/Button';
import TextField from './TextField';

export default function InviteForm({ teamID }: { teamID: number }) {
  const { label, link, error, saving, handleChange, handleSubmit } = useInviteForm(teamID);
  const fieldName = `invite-label-${teamID}`;

  return (
    <form onSubmit={handleSubmit} noValidate className="mt-3 flex flex-col gap-3">
      <TextField
        label="Name of the player you invite"
        name={fieldName}
        maxLength={100}
        value={label}
        onChange={handleChange}
      />
      {error && (
        <p role="alert" className="text-sm text-crimson">
          {error}
        </p>
      )}
      <Button type="submit" variant="primaryOutline" small disabled={saving}>
        {saving ? 'Creating...' : 'Create invite link'}
      </Button>
      {link && (
        <div role="status" className="flex flex-col gap-1 text-sm">
          <p>Copy this link and send it. It works once and expires in 7 days.</p>
          <input
            readOnly
            aria-label="Invite link"
            value={link}
            onFocus={(event) => event.target.select()}
            className="border border-surface-2 bg-surface px-3 py-2 text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold"
          />
        </div>
      )}
    </form>
  );
}
