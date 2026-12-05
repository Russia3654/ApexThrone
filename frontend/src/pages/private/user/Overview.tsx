import OpenForYourTeams from '../../../components/ui/Dashboard/OpenForYourTeams';
import GettingStarted from '../../../components/ui/Dashboard/GettingStarted';
import NextTournament from '../../../components/ui/Dashboard/NextTournament';
import QuickActions from '../../../components/ui/Dashboard/QuickActions';
import StatCard from '../../../components/ui/Dashboard/StatCard';
import StateMessage from '../../../components/ui/Content/StateMessage';
import { useTournaments } from '../../../hooks/useTournaments';
import { useUserArea } from '../../../hooks/useUserArea';
import { useUserAuth } from '../../../hooks/useUserAuth';
import { teamCounts } from '../../../utils/teamCounts';
import { nextRegistration, onboardingSteps, openForMyTeams } from '../../../utils/userOverview';

export default function Overview() {
  const { state: auth } = useUserAuth();
  const { teams, registrations } = useUserArea();
  const upcoming = useTournaments();

  if (auth.status !== 'authenticated') return null;
  if (teams.state.status === 'loading') {
    return <StateMessage kind="loading" label="Loading your dashboard..." />;
  }
  if (teams.state.status === 'error') {
    return <StateMessage kind="error" message={teams.state.message} onRetry={teams.reload} />;
  }

  // a failed registrations request only hides the registration numbers
  const rows = registrations.status === 'ready' ? registrations.registrations : [];
  const counts = teamCounts(teams.state.teams);
  const steps = onboardingSteps(teams.state.teams, rows);
  const captained = teams.state.teams.filter((team) => team.role === 'captain').length;

  return (
    <div className="flex flex-col gap-8">
      <h1 className="text-3xl font-bold">
        Welcome, <span className="text-gold">{auth.user.username}</span>
      </h1>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatCard value={counts.total} label="My teams" />
        <StatCard value={counts.approved} label="Approved" tone="cyan" />
        <StatCard value={captained} label="As captain" />
        <StatCard value={rows.length} label="Registrations" tone="cyan" />
      </div>
      {registrations.status === 'error' && (
        <p role="alert" className="text-crimson">
          {registrations.message}
        </p>
      )}
      <div className="grid items-start gap-6 lg:grid-cols-[2fr_1fr]">
        {steps.every((step) => step.done) ? (
          <OpenForYourTeams
            items={
              upcoming.status === 'ready'
                ? openForMyTeams(upcoming.tournaments, teams.state.teams, rows)
                : null
            }
          />
        ) : (
          <GettingStarted steps={steps} />
        )}
        <div className="flex flex-col gap-6">
          <NextTournament next={nextRegistration(rows)} />
          <QuickActions />
        </div>
      </div>
    </div>
  );
}
