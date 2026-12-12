import type { Metadata } from "next";
import { LandingNav } from "@/components/landing/landing-nav";
import { Hero } from "@/components/landing/hero";
import { PaperShowcase } from "@/components/landing/paper-showcase";
import { IndustrialChallenge } from "@/components/landing/industrial-challenge";
import { WorkflowDiagram } from "@/components/landing/workflow-diagram";
import { BenchmarksShowcase } from "@/components/landing/benchmarks-showcase";
import { ValidationRigor } from "@/components/shared/validation-rigor";
import { IndustrialGallery } from "@/components/landing/industrial-gallery";
import { References } from "@/components/landing/references";
import { Footer } from "@/components/landing/footer";

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
  },
};

export default function Home() {
  return (
    <div className="min-h-dvh overflow-x-hidden bg-bg pt-3">
      <a
        href="#main"
        className="sr-only z-50 rounded-pill bg-lime px-4 py-2 font-semibold text-on-lime focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>
      <LandingNav />
      <main id="main" className="flex flex-col gap-16 pb-20 sm:gap-24">
        <Hero />
        <PaperShowcase />
        <IndustrialChallenge />
        <WorkflowDiagram />
        <BenchmarksShowcase />
        <ValidationRigor />
        <IndustrialGallery />
        <References />
      </main>
      <Footer />
    </div>
  );
}
