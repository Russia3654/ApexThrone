import TournamentList from '../../components/ui/Tournaments/TournamentList';
import { useTournaments } from '../../hooks/useTournaments';

export default function Tournaments() {
  const state = useTournaments();

  return (
    <div className="flex flex-col gap-6">
      <h1 className="font-display text-3xl font-bold uppercase tracking-widest text-gold">
        Tournaments
      </h1>
      <TournamentList state={state} />
    </div>
  );
}
