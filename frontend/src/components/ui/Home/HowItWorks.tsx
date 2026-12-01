const STEPS = [
  { title: 'Build your team', text: 'Choose your game and gather your players.' },
  { title: 'Enter a tournament', text: 'Pick a competition and sign your team up.' },
  { title: 'Take the throne', text: 'Win your matches and finish on top.' },
];

export default function HowItWorks() {
  return (
    <section aria-labelledby="how-title" className="space-y-6 py-12">
      <h2 id="how-title" className="text-center font-display text-3xl font-bold uppercase">
        How it <span className="text-gold">works</span>
      </h2>
      <ol className="grid gap-4 md:grid-cols-3">
        {STEPS.map((step, index) => (
          <li key={step.title} className="cut-corners space-y-2 bg-surface p-6">
            <p className="font-display text-4xl font-bold text-crimson">{index + 1}</p>
            <h3 className="font-display text-xl font-bold uppercase">{step.title}</h3>
            <p className="text-ink-muted">{step.text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
