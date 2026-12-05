import TeamList from '../../../components/ui/Dashboard/TeamList';
import { useUserArea } from '../../../hooks/useUserArea';

export default function MyTeams() {
  const { teams } = useUserArea();

  return (
    <section className="flex flex-col gap-4">
      <h1 className="text-3xl font-bold">
        My <span className="text-gold">teams</span>
      </h1>
      <TeamList state={teams.state} />
    </section>
  );
}
