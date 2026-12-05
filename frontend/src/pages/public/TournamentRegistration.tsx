import RegisterTeamBox from '../../components/ui/Tournaments/RegisterTeamBox';
import { useMyTeams } from '../../hooks/useMyTeams';
import { useTournamentRegistration } from '../../hooks/useTournamentRegistration';
import { PublicTournament } from '../../types/tournaments';
import { registrableTeams } from '../../utils/registrableTeams';

export default function TournamentRegistration({ tournament }: { tournament: PublicTournament }) {
  const { state } = useMyTeams();
  const teams = state.status === 'ready' ? registrableTeams(state.teams, tournament.game_ID) : [];
  const registration = useTournamentRegistration(
    tournament.id,
    teams.length > 0 ? String(teams[0].id) : '',
  );

  return (
    <RegisterTeamBox
      full={tournament.registered_count >= tournament.max_teams}
      teamsState={state}
      teams={teams}
      registration={registration}
    />
  );
}
