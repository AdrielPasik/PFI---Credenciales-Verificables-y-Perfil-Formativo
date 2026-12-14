import { Actors } from '@/components/actors';
import { AiSection } from '@/components/ai-section';
import { Architecture } from '@/components/architecture';
import { DeploymentStatus } from '@/components/deployment-status';
import { Hero } from '@/components/hero';
import { Problem } from '@/components/problem';
import { RevealObserver } from '@/components/reveal-observer';
import { Footer, Project } from '@/components/project';
import { Showcase } from '@/components/showcase/showcase';
import { SiteHeader } from '@/components/site-header';

export default function HomePage() {
  return (
    <>
      <a href="#recorrido" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:rounded-control focus:bg-surface focus:px-4 focus:py-2">
        Saltar al recorrido
      </a>
      <SiteHeader />
      <main>
        <Hero />
        <Problem />
        <Actors />
        <Showcase />
        <AiSection />
        <Architecture />
        <DeploymentStatus />
        <Project />
      </main>
      <Footer />
      <RevealObserver />
    </>
  );
}
