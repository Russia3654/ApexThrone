import type { ButtonVariant } from '../types/ui';

export const BASE =
  'inline-block cut-corners px-4 py-2 font-display font-bold uppercase tracking-wider text-bg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan';

export const VARIANTS: Record<ButtonVariant, string> = {
  primary: 'bg-gradient-to-b from-gold-light to-gold hover:brightness-110',
  primaryOutline: 'border-2 border-gold !text-ink hover:bg-gold/20',
  danger: 'bg-crimson hover:shadow-glow-red',
  dangerOutline: 'border-2 border-crimson !text-ink hover:bg-crimson/20',
};

// Small size, used inside tables.
export const SMALL = '!px-4 !py-1.5 text-sm';
