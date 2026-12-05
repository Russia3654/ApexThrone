import Button from '../../components/ui/Buttons/Button';
import StatCard from '../../components/ui/Dashboard/StatCard';
import TeamList from '../../components/ui/Dashboard/TeamList';
import WelcomeBanner from '../../components/ui/Dashboard/WelcomeBanner';
import TeamForm from '../../components/ui/Forms/TeamForm';
import { useMyTeams } from '../../hooks/useMyTeams';
import { useTeamForm } from '../../hooks/useTeamForm';
import { useUserAuth } from '../../hooks/useUserAuth';
import { useUserSignOut } from '../../hooks/useUserSignOut';
import { teamCounts } from '../../utils/teamCounts';

export default function Dashboard() {
  const { state } = useUserAuth();
  const { busy, failed, handleSignOut } = useUserSignOut();
  const teams = useMyTeams();
  const teamForm = useTeamForm(teams.reload);

  // RequireUser already guarantees this; the line tells TypeScript that `user` exists
  if (state.status !== 'authenticated') {
    return null;
  }

  const counts = teams.state.status === 'ready' ? teamCounts(teams.state.teams) : null;

  return (
    <div className="flex flex-col gap-8">
      <WelcomeBanner username={state.user.username}>
        <Button variant="danger" onClick={handleSignOut} disabled={busy}>
          Sign out
        </Button>
      </WelcomeBanner>
      {failed && (
        <p role="alert" className="text-sm text-crimson">
          Sign out failed. Try again.
        </p>
      )}
      {counts && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <StatCard value={counts.total} label="My teams" />
          <StatCard value={counts.approved} label="Approved" tone="cyan" />
          <StatCard value={counts.pending} label="Waiting for approval" tone="crimson" />
        </div>
      )}
      <div className="grid items-start gap-8 lg:grid-cols-[2fr_1fr]">
        <section className="flex flex-col gap-3">
          <h2 className="font-display text-2xl font-bold uppercase">
            My <span className="text-gold">teams</span>
          </h2>
          <TeamList state={teams.state} />
        </section>
        <section className="cut-corners flex flex-col gap-3 bg-surface p-6">
          <h2 className="font-display text-2xl font-bold uppercase">
            Create a <span className="text-gold">team</span>
          </h2>
          <TeamForm form={teamForm} />
        </section>
      </div>
    </div>
  );
}
