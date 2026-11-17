import { ExternalLink } from "lucide-react";
import { REFERENCES } from "@/data/project";
import { Reveal } from "./reveal";
import { SectionHeading } from "./section-heading";

export function References() {
  return (
    <section
      id="references"
      aria-labelledby="references-title"
      className="mx-auto w-full max-w-[1440px] scroll-mt-24 px-gutter"
    >
      <Reveal>
        <SectionHeading
          id="references-title"
          kicker="15 · References"
          title="Sources"
          lead="Same numbering as the ISEF poster, so every [n] marker on this page points here."
        />
      </Reveal>
      <Reveal delay={0.05}>
        <ol className="mt-10 grid grid-cols-1 gap-x-8 rounded-card bg-surface p-card shadow-1 lg:grid-cols-2">
          {REFERENCES.map((r) => (
            <li
              key={r.n}
              id={`ref-${r.n}`}
              className="flex scroll-mt-28 gap-3 border-b border-line py-3.5 text-sm target:rounded-inner target:bg-lavender-soft target:px-3"
            >
              <span className="num w-7 shrink-0 font-semibold text-fg-muted">[{r.n}]</span>
              <span className="min-w-0">
                {r.text}{" "}
                {r.url ? (
                  <a
                    href={r.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex max-w-full items-center gap-1 font-medium break-all text-indigo underline-offset-4 hover:underline"
                  >
                    {r.url.replace(/^https?:\/\//, "")}
                    <ExternalLink aria-hidden className="size-3 shrink-0" />
                    <span className="sr-only">(opens in a new tab)</span>
                  </a>
                ) : (
                  <span className="text-fg-muted">(No online link given.)</span>
                )}
              </span>
            </li>
          ))}
        </ol>
      </Reveal>
    </section>
  );
}
