import { useParams } from 'react-router-dom';
import dimRoom from '../../assets/art/photo-dim-room.jpg';
import stage from '../../assets/art/photo-stage.jpg';
import watchParty from '../../assets/art/photo-watch-party.jpg';
import CtaCard from '../../components/ui/Content/CtaCard';
import PageHero from '../../components/ui/Content/PageHero';
import StateMessage from '../../components/ui/Content/StateMessage';
import SubjectIcon from '../../components/ui/Content/SubjectIcon';
import SubjectSection from '../../components/ui/Content/SubjectSection';
import SubpageList from '../../components/ui/Content/SubpageList';
import BackLink from '../../components/ui/Links/BackLink';
import { usePage } from '../../hooks/usePage';
import { useUserAuth } from '../../hooks/useUserAuth';
import NotFound from './NotFound';

// The page slug picks the banner photo; any other page gets the dim room.
const HERO_IMAGES: Record<string, string> = { about: stage, contact: watchParty };
const CONTACT_ICONS = ['mail', 'pin'] as const;

export default function ContentPage() {
  const { slug = '' } = useParams();
  const result = usePage(slug);
  const { state: user } = useUserAuth();

  if (result.status === 'loading') {
    return <StateMessage kind="loading" label="Loading page..." />;
  }
  if (result.status === 'notFound') {
    return <NotFound />;
  }
  if (result.status === 'error') {
    return <StateMessage kind="error" message="The page could not be loaded. Please reload." />;
  }

  const { page } = result;
  const isEmpty = page.subjects.length === 0 && page.subpages.length === 0;
  // the questions of the seed sit on the core page "rules"; a subpage "faq" works too
  const isFaq = slug === 'faq' || slug === 'rules';
  const ctaTarget = user.status === 'authenticated' ? '/dashboard' : '/register';

  return (
    <article className="space-y-8">
      {page.parent && (
        <BackLink to={`/${page.parent.slug}`}>{`Back to ${page.parent.menu_name}`}</BackLink>
      )}
      <PageHero title={page.menu_name} image={HERO_IMAGES[slug] ?? dimRoom} />
      {page.subpages.length > 0 && <SubpageList subpages={page.subpages} />}
      <div className={slug === 'contact' ? 'grid gap-4 sm:grid-cols-2' : 'space-y-4'}>
        {page.subjects.map((subject, index) => (
          <SubjectSection
            key={subject.id}
            subject={subject}
            collapsible={isFaq}
            open={isFaq && index === 0}
            icon={
              slug === 'contact' && index < 2 ? (
                <SubjectIcon kind={CONTACT_ICONS[index]} />
              ) : undefined
            }
          />
        ))}
      </div>
      {isEmpty && <p className="text-ink-muted">This page has no content yet.</p>}
      <CtaCard
        to={ctaTarget}
        label={user.status === 'authenticated' ? 'My dashboard' : 'Create an account'}
      />
    </article>
  );
}
