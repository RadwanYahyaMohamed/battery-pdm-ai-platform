import type { Metadata } from "next";
import { AcademicSupervision } from "@/components/landing/academic-supervision";
import { BeforeYouAsk } from "@/components/landing/before-you-ask";
import { Footer } from "@/components/landing/footer";
import { Hero } from "@/components/landing/hero";
import { IncidentsSection } from "@/components/landing/incidents-section";
import { IndustrialDeploymentSection } from "@/components/landing/industrial-deployment-section";
import { LandingNav } from "@/components/landing/landing-nav";
import { PaperShowcase } from "@/components/landing/paper-showcase";
import { PdmWorkflowSection } from "@/components/landing/pdm-workflow-section";
import { ScaleEconomicsSection } from "@/components/landing/scale-economics-section";
import { SolutionProofsSection } from "@/components/landing/solution-proofs-section";
import { WhyPdmSection } from "@/components/landing/why-pdm-section";

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
  },
};

export default function Home() {
  return (
    <div className="min-h-dvh overflow-x-clip bg-paper text-paper-ink">
      <a
        href="#main"
        className="sr-only z-50 rounded-pill bg-lime px-4 py-2 font-semibold text-on-lime focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>
      <LandingNav />
      <main id="main">
        <Hero />
        <IncidentsSection />
        <ScaleEconomicsSection />
        <WhyPdmSection />
        <PdmWorkflowSection />
        <SolutionProofsSection />
        <IndustrialDeploymentSection />
        <div className="border-t border-paper-line bg-paper-alt py-24 lg:py-32">
          <PaperShowcase />
        </div>
        <AcademicSupervision />
        <BeforeYouAsk />
      </main>
      <Footer />
    </div>
  );
}
