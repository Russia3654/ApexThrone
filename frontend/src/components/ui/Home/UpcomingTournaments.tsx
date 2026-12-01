import SectionTitle from './SectionTitle';

export default function UpcomingTournaments() {
  return (
    <section aria-labelledby="upcoming-title" className="space-y-10">
      <SectionTitle id="upcoming-title" eyebrow="Next up" title="Upcoming" accent="tournaments" />
      <p className="cut-corners border border-dashed border-surface-2 bg-surface p-10 text-center text-ink-muted">
        No tournaments announced yet. Check back soon.
      </p>
    </section>
  );
}
