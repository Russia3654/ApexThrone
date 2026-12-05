import TeamForm from '../../../components/ui/Forms/TeamForm';
import { useTeamForm } from '../../../hooks/useTeamForm';
import { useUserArea } from '../../../hooks/useUserArea';

export default function CreateTeam() {
  const { teams } = useUserArea();
  const teamForm = useTeamForm(teams.reload);

  return (
    <section className="cut-corners flex max-w-xl flex-col gap-4 bg-surface p-6">
      <h1 className="text-3xl font-bold">
        Create a <span className="text-gold">team</span>
      </h1>
      <TeamForm form={teamForm} />
    </section>
  );
}
