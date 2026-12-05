import Ticker from '../../components/ui/Home/Ticker';
import Hero from '../../components/ui/Home/Hero';
import HowItWorks from '../../components/ui/Home/HowItWorks';
import SectionTitle from '../../components/ui/Home/SectionTitle';
import UpcomingTournaments from '../../components/ui/Home/UpcomingTournaments';
import LinkButton from '../../components/ui/Links/LinkButton';
import GamesSection from '../../components/ui/Home/GamesSection';
import { useGames } from '../../hooks/useGames';
import { useTournaments } from '../../hooks/useTournaments';

export default function Home() {
  const games = useGames();
  const tournaments = useTournaments();
  return (
    <div className="space-y-24 pb-24">
      <Hero />
      <Ticker names={games.status === 'ready' ? games.games.map((game) => game.name) : []} />
      <div className="mx-auto w-full max-w-6xl space-y-24 px-6">
        <HowItWorks />
        <GamesSection state={games} />
        <UpcomingTournaments state={tournaments} />
        <section
          aria-labelledby="cta-title"
          className="cut-corners space-y-8 bg-gradient-to-r from-surface-2 via-surface to-surface-2 px-6 py-16 text-center"
        >
          <SectionTitle id="cta-title" eyebrow="Ready?" title="Your team. Your" accent="throne." />
          <LinkButton to="/register">Create your account</LinkButton>
        </section>
      </div>
    </div>
  );
}
