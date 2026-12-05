type SectionTitleProps = {
  id: string;
  eyebrow: string;
  title: string;
  accent: string;
};

// Left aligned: "01 / Three steps" over the title.
export default function SectionTitle({ id, eyebrow, title, accent }: SectionTitleProps) {
  return (
    <div className="space-y-2">
      <p className="font-display text-sm font-bold uppercase tracking-[0.3em] text-gold">
        {eyebrow}
      </p>
      <h2 id={id} className="text-3xl font-bold md:text-5xl">
        {title} <span className="text-gold">{accent}</span>
      </h2>
    </div>
  );
}
