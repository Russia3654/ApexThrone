import counterStrike from '../assets/art/banner-counter-strike-2.svg';
import dota from '../assets/art/banner-dota-2.svg';
import fortnite from '../assets/art/banner-fortnite.svg';
import league from '../assets/art/banner-league-of-legends.svg';
import neutral from '../assets/art/banner-neutral.svg';
import valorant from '../assets/art/banner-valorant.svg';

const BANNERS: Record<string, string> = {
  Valorant: valorant,
  'League of Legends': league,
  'Counter-Strike 2': counterStrike,
  'Dota 2': dota,
  Fortnite: fortnite,
};

// An unknown game gets the neutral banner.
export function gameBanner(name: string): string {
  return BANNERS[name] ?? neutral;
}
