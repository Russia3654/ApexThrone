import Button from '../../components/ui/Buttons/Button';
import TeamList from '../../components/ui/Dashboard/TeamList';
import TeamForm from '../../components/ui/Forms/TeamForm';
import { useMyTeams } from '../../hooks/useMyTeams';
import { useTeamForm } from '../../hooks/useTeamForm';
import { useUserAuth } from '../../hooks/useUserAuth';
import { useUserSignOut } from '../../hooks/useUserSignOut';

export default function Dashboard() {
  const { state } = useUserAuth();
  const { busy, failed, handleSignOut } = useUserSignOut();
  const teams = useMyTeams();
  const teamForm = useTeamForm(teams.reload);

  // RequireUser already guarantees this; the line tells TypeScript that `user` exists
  if (state.status !== 'authenticated') {
    return null;
  }

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col items-start gap-3">
        <h1 className="font-display text-3xl font-bold uppercase tracking-widest text-gold">
          Dashboard
        </h1>
        <p>Signed in as {state.user.username}</p>
        {failed && (
          <p role="alert" className="text-sm text-crimson">
            Sign out failed. Try again.
          </p>
        )}
        <Button onClick={handleSignOut} disabled={busy}>
          Sign out
        </Button>
      </header>
      <section className="flex flex-col gap-3">
        <h2 className="font-display text-2xl font-bold uppercase">My teams</h2>
        <TeamList state={teams.state} />
      </section>
      <section className="flex flex-col gap-3">
        <h2 className="font-display text-2xl font-bold uppercase">Create a team</h2>
        <TeamForm form={teamForm} />
      </section>
    </div>
  );
}
