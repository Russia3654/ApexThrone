import { ReactNode } from 'react';
import { MyTeamsState } from '../../../hooks/useMyTeams';
import { useTournamentRegistration } from '../../../hooks/useTournamentRegistration';
import { MyTeam } from '../../../types/teams';
import Button from '../Buttons/Button';
import SelectField from '../Forms/SelectField';
import LinkButton from '../Links/LinkButton';

type RegisterTeamBoxProps = {
  full: boolean;
  teamsState: MyTeamsState;
  teams: MyTeam[];
  registration: ReturnType<typeof useTournamentRegistration>;
};

export default function RegisterTeamBox({
  full,
  teamsState,
  teams,
  registration,
}: RegisterTeamBoxProps) {
  const { teamID, submitting, error, registered, handleChange, handleSubmit } = registration;

  let body: ReactNode;
  if (registered) {
    body = (
      <p role="status" className="text-gold">
        Your team is registered.
      </p>
    );
  } else if (full) {
    body = <p className="text-ink-muted">This tournament is full.</p>;
  } else if (teamsState.status === 'loading') {
    body = (
      <p role="status" className="text-ink-muted">
        Loading your teams...
      </p>
    );
  } else if (teamsState.status === 'error') {
    body = (
      <p role="alert" className="text-crimson">
        {teamsState.message}
      </p>
    );
  } else if (teams.length === 0) {
    body = (
      <div className="flex flex-col items-start gap-3">
        <p className="text-ink-muted">
          To register you need an approved team of this game that you captain.
        </p>
        <LinkButton to="/dashboard">My dashboard</LinkButton>
      </div>
    );
  } else {
    body = (
      <form onSubmit={handleSubmit} noValidate className="flex w-full max-w-sm flex-col gap-4">
        <SelectField
          label="Team"
          name="team_ID"
          value={teamID}
          onChange={handleChange}
          options={teams.map((team) => ({ value: String(team.id), label: team.name }))}
        />
        {error && (
          <p role="alert" className="text-sm text-crimson">
            {error}
          </p>
        )}
        <Button type="submit" disabled={submitting}>
          {submitting ? 'Registering...' : 'Register team'}
        </Button>
      </form>
    );
  }

  return (
    <section
      aria-labelledby="register-title"
      className="cut-corners flex flex-col gap-4 border border-surface-2 bg-surface p-6"
    >
      <h2 id="register-title" className="font-display text-xl font-bold text-gold">
        Register a team
      </h2>
      {body}
    </section>
  );
}
