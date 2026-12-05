export type SlotsLevel = 'open' | 'almost' | 'full';

// "almost" starts at 85 % of the places taken.
export function slotsLevel(registered: number, max: number): SlotsLevel {
  if (registered >= max) return 'full';
  if (registered / max >= 0.85) return 'almost';
  return 'open';
}
