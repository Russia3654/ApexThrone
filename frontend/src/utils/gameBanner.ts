import counterStrike from '../assets/art/banner-counter-strike-2.svg';
import dota from '../assets/art/banner-dota-2.svg';
import fortnite from '../assets/art/banner-fortnite.svg';
import league from '../assets/art/banner-league-of-legends.svg';
import neutral from '../assets/art/banner-neutral.svg';
import cs2Photo from '../assets/art/game-cs2.jpg';
import dotaPhoto from '../assets/art/game-dota2.jpg';
import fortnitePhoto from '../assets/art/game-fortnite.jpg';
import leaguePhoto from '../assets/art/game-lol.jpg';
import valorantPhoto from '../assets/art/game-valorant.jpg';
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

const PHOTOS: Record<string, string> = {
  Valorant: valorantPhoto,
  'League of Legends': leaguePhoto,
  'Counter-Strike 2': cs2Photo,
  'Dota 2': dotaPhoto,
  Fortnite: fortnitePhoto,
};

// Photo behind a game tile; null when the game has none.
export function gamePhoto(name: string): string | null {
  return PHOTOS[name] ?? null;
}
