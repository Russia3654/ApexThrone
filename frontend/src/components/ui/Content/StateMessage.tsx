import { ReactNode } from 'react';

type StateMessageProps =
  | { kind: 'loading'; label: string; cards?: number }
  | { kind: 'empty'; title: string; text?: string; action?: ReactNode }
  | { kind: 'error'; message: string; onRetry?: () => void };

const CARD = 'cut-corners flex flex-col items-center gap-3 bg-surface p-10 text-center';

// One look for the three states every list or page can be in.
export default function StateMessage(props: StateMessageProps) {
  if (props.kind === 'loading') {
    return (
      <div role="status" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <span className="sr-only">{props.label}</span>
        {Array.from({ length: props.cards ?? 3 }, (_, index) => (
          <div
            key={index}
            aria-hidden="true"
            className="cut-corners h-48 animate-pulse bg-surface-2 motion-reduce:animate-none"
          />
        ))}
      </div>
    );
  }
  if (props.kind === 'empty') {
    return (
      <div className={CARD}>
        <p className="font-display text-2xl font-bold uppercase tracking-wider">{props.title}</p>
        {props.text && <p className="text-ink-muted">{props.text}</p>}
        {props.action}
      </div>
    );
  }
  return (
    <div role="alert" className={`${CARD} bg-crimson/5 ring-1 ring-crimson/50`}>
      <p className="text-crimson">{props.message}</p>
      {props.onRetry && (
        <button
          type="button"
          onClick={props.onRetry}
          className="cut-corners border-2 border-white/20 px-4 py-1.5 font-display text-sm font-bold uppercase tracking-wider hover:border-gold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan"
        >
          Try again
        </button>
      )}
    </div>
  );
}
