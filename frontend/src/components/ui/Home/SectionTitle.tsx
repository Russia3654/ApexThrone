type SectionTitleProps = {
  id: string;
  eyebrow: string;
  title: string;
  accent: string;
};

export default function SectionTitle({ id, eyebrow, title, accent }: SectionTitleProps) {
  return (
    <div className="space-y-2 text-center">
      <p className="font-display text-sm font-bold uppercase tracking-[0.4em] text-crimson">
        {eyebrow}
      </p>
      <h2 id={id} className="text-4xl font-bold md:text-5xl">
        {title} <span className="text-gold">{accent}</span>
      </h2>
    </div>
  );
}
