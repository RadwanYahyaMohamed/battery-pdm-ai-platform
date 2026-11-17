import { LandingNav } from "@/components/landing/landing-nav";
import { Hero } from "@/components/landing/hero";
import { Abstract } from "@/components/landing/abstract";
import { Background, ResearchProblem, ResearchQuestion } from "@/components/landing/research";
import { Methods } from "@/components/landing/methods";
import { Hardware } from "@/components/landing/hardware";
import { Materials } from "@/components/landing/materials";
import { Applications, Relevance } from "@/components/landing/applications";
import { Conclusion, FutureDirections, ProjectStatus } from "@/components/landing/outlook";
import { Features } from "@/components/landing/features";
import { Team } from "@/components/landing/team";
import { References } from "@/components/landing/references";
import { Footer } from "@/components/landing/footer";

export default function Home() {
  return (
    <div className="min-h-dvh bg-bg pt-3">
      <a
        href="#main"
        className="sr-only z-50 rounded-pill bg-lime px-4 py-2 font-semibold text-on-lime focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>
      <LandingNav />
      <main id="main" className="flex flex-col gap-24 pb-24 sm:gap-32">
        <Hero />
        <Abstract />
        <ResearchProblem />
        <ResearchQuestion />
        <Background />
        <Methods />
        <Hardware />
        <Materials />
        <Applications />
        <Relevance />
        <ProjectStatus />
        <FutureDirections />
        <Conclusion />
        <Features />
        <Team />
        <References />
      </main>
      <Footer />
    </div>
  );
}
