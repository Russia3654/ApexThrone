import LinkButton from '../Links/LinkButton';

export default function QuickActions() {
  return (
    <section aria-labelledby="quick-title" className="cut-corners space-y-3 bg-surface p-6">
      <h2 id="quick-title" className="font-display text-xl font-bold">
        Quick actions
      </h2>
      <div className="flex flex-col items-start gap-3">
        <LinkButton to="/dashboard/teams" variant="primaryOutline">
          Create an invite link
        </LinkButton>
        <LinkButton to="/tournaments" variant="primaryOutline">
          Browse tournaments
        </LinkButton>
        <LinkButton to="/dashboard/create" variant="primaryOutline">
          Create a team
        </LinkButton>
      </div>
    </section>
  );
}
