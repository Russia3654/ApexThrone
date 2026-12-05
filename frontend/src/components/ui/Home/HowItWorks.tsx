import SectionTitle from './SectionTitle';

const STEPS = [
  { title: 'Build your team', text: 'Choose your game and gather your players.' },
  { title: 'Enter a tournament', text: 'Pick a competition and sign your team up.' },
  { title: 'Take the throne', text: 'Win your matches and finish on top.' },
];

export default function HowItWorks() {
  return (
    <section aria-labelledby="how-title" className="space-y-10">
      <SectionTitle id="how-title" eyebrow="01 / Three steps" title="How it" accent="works" />
      <ol className="grid gap-6 md:grid-cols-3">
        {STEPS.map((step, index) => (
          <li
            key={step.title}
            className="cut-corners lift relative space-y-3 border-t-4 border-gold bg-surface p-8"
          >
            <p
              aria-hidden="true"
              className="absolute right-4 top-0 font-display text-8xl font-bold text-white/5"
            >
              0{index + 1}
            </p>
            <h3 className="text-2xl font-bold">{step.title}</h3>
            <p className="text-ink-muted">{step.text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
