import Link from "next/link";
import { ArrowLeft, BatteryWarning } from "lucide-react";
import { BrandMark } from "@/components/layout/brand";

export default function NotFound() {
  return (
    <main className="grid min-h-dvh place-items-center bg-bg p-gutter">
      <div className="relative w-full max-w-3xl overflow-hidden rounded-shell bg-ink p-8 text-on-ink shadow-2 sm:p-14">
        <div
          aria-hidden
          className="absolute inset-0 [background-image:radial-gradient(rgb(255_255_255/0.07)_1px,transparent_1px)] [background-size:22px_22px]"
        />
        <div className="relative">
          <BrandMark className="size-10" />
          <p className="mt-10 flex items-end gap-4">
            <span className="num text-[clamp(5rem,3rem+10vw,10rem)] leading-[0.8] font-extralight tracking-tighter">
              404
            </span>
            <span className="mb-2 grid size-14 place-items-center rounded-full bg-lime text-on-lime">
              <BatteryWarning aria-hidden className="size-7" strokeWidth={1.5} />
            </span>
          </p>
          <h1 className="mt-6 text-[clamp(1.75rem,1.2rem+2vw,2.75rem)] leading-tight font-bold tracking-tight">
            This page ran out of charge.
          </h1>
          <p className="mt-3 max-w-md text-on-ink-muted">
            The page you are looking for does not exist or has moved. Head back to the live
            dashboard.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/dashboard"
              className="inline-flex h-12 items-center gap-2 rounded-pill bg-lime px-6 font-semibold text-on-lime transition-transform hover:scale-[1.03]"
            >
              <ArrowLeft aria-hidden className="size-4" /> Live monitoring
            </Link>
            <Link
              href="/"
              className="inline-flex h-12 items-center rounded-pill bg-ink-muted px-6 font-semibold transition-colors hover:bg-on-ink/15"
            >
              Project home
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
