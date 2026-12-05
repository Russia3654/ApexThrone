import { splitAccent } from '../../../utils/splitAccent';

type PageHeroProps = {
  title: string;
  image: string;
};

export default function PageHero({ title, image }: PageHeroProps) {
  const [start, accent] = splitAccent(title);

  return (
    <header
      className="cut-corners relative overflow-hidden bg-surface bg-cover bg-center px-8 py-16"
      style={{ backgroundImage: `url(${image})` }}
    >
      {/* dark overlay: keeps the title readable and hides photo details */}
      <div className="absolute inset-0 bg-gradient-to-r from-bg via-bg/80 to-bg/30" aria-hidden />
      <h1 className="relative font-display text-3xl font-bold uppercase tracking-wider md:text-5xl">
        {start && `${start} `}
        <span className="text-gold">{accent}</span>
      </h1>
    </header>
  );
}
