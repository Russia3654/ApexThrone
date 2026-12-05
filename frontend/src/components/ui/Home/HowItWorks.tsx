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
      <ol className="divide-y divide-white/10 border-y border-white/10">
        {STEPS.map((step, index) => (
          <li
            key={step.title}
            className="grid items-baseline gap-2 py-7 transition-colors hover:bg-surface/60 md:grid-cols-[6rem_1fr_1.4fr] md:gap-8 md:px-4"
          >
            <span aria-hidden="true" className="font-display text-3xl font-bold text-gold">
              0{index + 1}
            </span>
            <h3 className="text-xl font-bold">{step.title}</h3>
            <p className="text-ink-muted">{step.text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
