const ACCENTS: Record<string, string> = {
  Valorant: 'from-crimson',
  'League of Legends': 'from-cyan',
  'Counter-Strike 2': 'from-gold',
  'Dota 2': 'from-crimson',
  Fortnite: 'from-cyan',
};

export function gameAccent(name: string): string {
  return ACCENTS[name] ?? 'from-gold';
}
