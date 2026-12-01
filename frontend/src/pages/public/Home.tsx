import Hero from '../../components/ui/Home/Hero';
import HowItWorks from '../../components/ui/Home/HowItWorks';
import LinkButton from '../../components/ui/Links/LinkButton';

export default function Home() {
  return (
    <>
      <Hero />
      <HowItWorks />
      <section className="cut-corners space-y-4 bg-surface-2 p-8 text-center">
        <h2 className="font-display text-3xl font-bold uppercase">Ready to compete?</h2>
        <LinkButton to="/about">Learn about us</LinkButton>
      </section>
    </>
  );
}
