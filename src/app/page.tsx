import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { BrandMark } from "@/components/layout/brand";

/** Temporary home; the full landing page is built after the dashboard style review. */
export default function Home() {
  return (
    <main className="grid min-h-dvh place-items-center bg-bg p-6">
      <div className="flex flex-col items-center gap-6 text-center">
        <BrandMark className="size-14" />
        <h1 className="max-w-2xl text-display leading-[1.02] font-bold tracking-[-0.04em]">
          Predictive maintenance for industrial batteries
        </h1>
        <Link
          href="/dashboard"
          className="inline-flex h-12 items-center gap-2 rounded-pill bg-fg px-6 font-semibold text-surface"
        >
          Open dashboard <ArrowRight aria-hidden className="size-4" />
        </Link>
      </div>
    </main>
  );
}
