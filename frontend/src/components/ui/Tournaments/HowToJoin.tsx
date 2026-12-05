const STEPS = [
  { title: 'Create a team', text: 'Pick your game and name your team. You become its captain.' },
  { title: 'Get approved', text: 'An admin checks your team. Then you can invite your players.' },
  { title: 'Register', text: 'Open a tournament of your game and sign your team up.' },
];

export default function HowToJoin() {
  return (
    <section aria-labelledby="join-title" className="space-y-4">
      <h2 id="join-title" className="text-2xl font-bold">
        How to <span className="text-gold">join</span>
      </h2>
      <ol className="grid gap-4 md:grid-cols-3">
        {STEPS.map((step, index) => (
          <li key={step.title} className="cut-corners border-t-2 border-gold bg-surface p-5">
            <p
              aria-hidden="true"
              className="font-display text-sm font-bold tracking-[0.3em] text-gold"
            >
              {String(index + 1).padStart(2, '0')}
            </p>
            <h3 className="text-xl font-bold">{step.title}</h3>
            <p className="text-ink-muted">{step.text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
