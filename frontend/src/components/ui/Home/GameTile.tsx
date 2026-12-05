import { gameBanner, gamePhoto } from '../../../utils/gameBanner';

type GameTileProps = { name: string; teamSize: number };

export default function GameTile({ name, teamSize }: GameTileProps) {
  const photo = gamePhoto(name);
  return (
    <li className="cut-corners lift relative flex aspect-[3/4] flex-col justify-end overflow-hidden bg-surface p-5">
      {photo && (
        <img
          src={photo}
          alt=""
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
      )}
      <img
        src={gameBanner(name)}
        alt=""
        className="absolute inset-0 h-full w-full object-cover opacity-80 mix-blend-screen"
      />
      <span
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-bg via-bg/25 to-transparent"
      />
      <h3 className="relative font-display text-xl font-bold leading-tight text-ink">{name}</h3>
      <p className="relative text-sm text-ink-muted">{`${teamSize} players per team`}</p>
    </li>
  );
}
