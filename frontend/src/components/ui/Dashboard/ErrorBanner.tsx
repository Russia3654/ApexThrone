// Server or validation error at the top of a card.
export default function ErrorBanner({ message }: { message: string }) {
  return (
    <p role="alert" className="border-l-4 border-crimson bg-crimson/10 px-4 py-3 text-crimson">
      {message}
    </p>
  );
}
