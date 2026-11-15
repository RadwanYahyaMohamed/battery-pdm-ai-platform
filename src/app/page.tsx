import { LandingNav } from "@/components/landing/landing-nav";
import { Hero } from "@/components/landing/hero";
import { Problem } from "@/components/landing/problem";
import { Solution } from "@/components/landing/solution";
import { ArchitectureDiagram } from "@/components/landing/architecture-diagram";
import { Features } from "@/components/landing/features";
import { Team } from "@/components/landing/team";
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
        <Problem />
        <Solution />
        <ArchitectureDiagram />
        <Features />
        <Team />
      </main>
      <Footer />
    </div>
  );
}
