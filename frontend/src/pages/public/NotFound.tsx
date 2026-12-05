import LinkButton from '../../components/ui/Links/LinkButton';

export default function NotFound() {
  return (
    <div className="flex flex-col items-center gap-4 py-10 text-center">
      <p
        aria-hidden="true"
        className="bg-gradient-to-b from-gold-light to-gold bg-clip-text font-display text-[clamp(120px,24vw,260px)] font-bold leading-none text-transparent"
      >
        404
      </p>
      <h1 className="text-4xl font-bold">Page not found</h1>
      <p className="text-ink-muted">This page does not exist.</p>
      <p className="text-ink-muted">Check the address or go back.</p>
      <div className="flex flex-wrap justify-center gap-4">
        <LinkButton to="/">Back to home</LinkButton>
        <LinkButton to="/tournaments" variant="primaryOutline">
          View tournaments
        </LinkButton>
      </div>
    </div>
  );
}
