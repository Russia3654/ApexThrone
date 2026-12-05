import { OpenTournament } from '../../../utils/userOverview';
import StateMessage from '../Content/StateMessage';
import LinkButton from '../Links/LinkButton';
import OpenTournamentList from './OpenTournamentList';

// Replaces "Getting started" once every step is done. items is null while the
// upcoming tournaments are loading or could not be loaded.
export default function OpenForYourTeams({ items }: { items: OpenTournament[] | null }) {
  return (
    <section aria-labelledby="open-title" className="flex flex-col gap-4">
      <h2 id="open-title" className="font-display text-xl font-bold">
        Open for <span className="text-gold">your teams</span>
      </h2>
      {items === null && <StateMessage kind="loading" label="Loading tournaments..." cards={1} />}
      {items !== null && items.length === 0 && (
        <StateMessage
          kind="empty"
          title="Nothing open right now"
          text="New tournaments for your teams show up here as soon as they are published."
          action={<LinkButton to="/tournaments">Browse tournaments</LinkButton>}
        />
      )}
      {items !== null && items.length > 0 && <OpenTournamentList items={items} />}
    </section>
  );
}
