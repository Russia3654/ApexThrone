import { OnboardingStep, progressPercent } from '../../../utils/userOverview';

export default function GettingStarted({ steps }: { steps: OnboardingStep[] }) {
  const percent = progressPercent(steps);

  return (
    <section aria-labelledby="started-title" className="cut-corners space-y-4 bg-surface p-6">
      <div className="flex items-baseline justify-between gap-4">
        <h2 id="started-title" className="font-display text-xl font-bold">
          Getting started
        </h2>
        <p className="text-sm text-ink-muted">{`${percent}% done`}</p>
      </div>
      <div
        role="progressbar"
        aria-label="Getting started progress"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        className="h-1.5 w-full bg-surface-2"
      >
        <div className="h-full bg-gold" style={{ width: `${percent}%` }} />
      </div>
      <ul className="space-y-2">
        {steps.map((step) => (
          <li key={step.label} className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className={`grid h-5 w-5 place-items-center text-xs font-bold ${step.done ? 'bg-cyan text-bg' : 'ring-1 ring-white/20'}`}
            >
              {step.done ? '✓' : ''}
            </span>
            <span className={step.done ? 'text-ink' : 'text-ink-muted'}>
              {step.label}
              <span className="sr-only">{step.done ? ' (done)' : ' (not yet)'}</span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
