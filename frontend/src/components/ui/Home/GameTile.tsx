import { gameBanner } from '../../../utils/gameBanner';

type GameTileProps = { name: string; teamSize: number };

export default function GameTile({ name, teamSize }: GameTileProps) {
  return (
    <li className="cut-corners relative flex aspect-[3/2] flex-col justify-end overflow-hidden bg-surface p-4">
      <img src={gameBanner(name)} alt="" className="absolute inset-0 h-full w-full object-cover" />
      <span
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-bg to-transparent"
      />
      <h3 className="relative font-display text-xl font-bold text-ink">{name}</h3>
      <p className="relative text-sm text-ink-muted">{`${teamSize} players per team`}</p>
    </li>
  );
}
