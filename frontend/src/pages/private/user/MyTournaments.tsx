import StateMessage from '../../../components/ui/Content/StateMessage';
import MyRegistrationList from '../../../components/ui/Dashboard/MyRegistrationList';
import OpenTournamentList from '../../../components/ui/Dashboard/OpenTournamentList';
import LinkButton from '../../../components/ui/Links/LinkButton';
import { useTournaments } from '../../../hooks/useTournaments';
import { useUserArea } from '../../../hooks/useUserArea';
import { openForMyTeams } from '../../../utils/userOverview';

export default function MyTournaments() {
  const { teams, registrations } = useUserArea();
  const upcoming = useTournaments();

  return (
    <div className="flex flex-col gap-10">
      <section aria-labelledby="mine-title" className="flex flex-col gap-4">
        <h1 id="mine-title" className="text-3xl font-bold">
          My <span className="text-gold">tournaments</span>
        </h1>
        {registrations.status === 'loading' && (
          <StateMessage kind="loading" label="Loading your tournaments..." cards={2} />
        )}
        {registrations.status === 'error' && (
          <StateMessage kind="error" message={registrations.message} />
        )}
        {registrations.status === 'ready' && registrations.registrations.length === 0 && (
          <StateMessage
            kind="empty"
            title="No tournaments yet"
            text="None of your teams is registered for a tournament."
            action={<LinkButton to="/tournaments">Browse tournaments</LinkButton>}
          />
        )}
        {registrations.status === 'ready' && registrations.registrations.length > 0 && (
          <MyRegistrationList rows={registrations.registrations} />
        )}
      </section>

      {registrations.status === 'ready' &&
        teams.state.status === 'ready' &&
        upcoming.status === 'ready' && (
          <OpenSection
            items={openForMyTeams(
              upcoming.tournaments,
              teams.state.teams,
              registrations.registrations,
            )}
          />
        )}
    </div>
  );
}

function OpenSection({ items }: { items: ReturnType<typeof openForMyTeams> }) {
  if (items.length === 0) return null;
  return (
    <section aria-labelledby="open-title" className="flex flex-col gap-4">
      <h2 id="open-title" className="text-2xl font-bold">
        Open for <span className="text-gold">your teams</span>
      </h2>
      <OpenTournamentList items={items} />
    </section>
  );
}
