import { Info } from "lucide-react";
import { MATERIALS, MATERIALS_NOTE } from "@/data/project";
import { Reveal } from "./reveal";
import { SectionHeading } from "./section-heading";

export function Materials() {
  return (
    <section
      id="materials"
      aria-labelledby="materials-title"
      className="mx-auto w-full max-w-[1440px] scroll-mt-24 px-gutter"
    >
      <Reveal>
        <SectionHeading
          id="materials-title"
          kicker="07 · Materials"
          title="Low-cost parts, bought locally."
          lead="Table 1 of the poster: the materials used to build the prototype. Prices in Egyptian pounds (L.E)."
        />
      </Reveal>

      <Reveal delay={0.05}>
        <div className="mt-10 rounded-card bg-surface p-card shadow-1">
          {/* ≥ md: table */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full border-separate border-spacing-0 text-sm">
              <caption className="sr-only">Materials used in constructing the prototype</caption>
              <thead>
                <tr>
                  {["Item", "Quantity", "Usage", "Price", "Source of purchase"].map((h, i, a) => (
                    <th
                      key={h}
                      scope="col"
                      className={
                        "bg-surface-sunken px-4 py-3 text-left text-xs font-medium whitespace-nowrap text-fg-muted" +
                        (i === 0 ? " rounded-l-control" : "") +
                        (i === a.length - 1 ? " rounded-r-control" : "") +
                        (h === "Price" ? " text-right" : "")
                      }
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {MATERIALS.map((m) => (
                  <tr
                    key={m.item}
                    className="align-top transition-colors hover:bg-surface-muted/60"
                  >
                    <th scope="row" className="border-b border-line px-4 py-3.5 text-left">
                      <span className="block font-semibold">{m.item}</span>
                      {m.spec && (
                        <span className="block text-xs font-normal text-fg-muted">{m.spec}</span>
                      )}
                    </th>
                    <td className="border-b border-line px-4 py-3.5 whitespace-nowrap">
                      {m.quantity}
                    </td>
                    <td className="border-b border-line px-4 py-3.5 text-fg-muted">{m.usage}</td>
                    <td className="num border-b border-line px-4 py-3.5 text-right font-semibold whitespace-nowrap">
                      {m.price}
                    </td>
                    <td className="border-b border-line px-4 py-3.5 whitespace-nowrap">
                      {m.source}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* < md: stacked cards */}
          <ul className="flex flex-col gap-2.5 md:hidden" aria-label="Materials">
            {MATERIALS.map((m) => (
              <li key={m.item} className="rounded-inner bg-surface-muted p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-semibold">{m.item}</p>
                    {m.spec && <p className="text-xs text-fg-muted">{m.spec}</p>}
                  </div>
                  <span className="num shrink-0 rounded-pill bg-surface px-2.5 py-1 text-xs font-semibold">
                    {m.price}
                  </span>
                </div>
                <p className="mt-2 text-sm text-fg-muted">{m.usage}</p>
                <dl className="mt-3 grid grid-cols-2 gap-x-4 text-sm">
                  <div>
                    <dt className="text-xs text-fg-muted">Quantity</dt>
                    <dd>{m.quantity}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-fg-muted">Source</dt>
                    <dd>{m.source}</dd>
                  </div>
                </dl>
              </li>
            ))}
          </ul>

          <p className="mt-4 flex items-start gap-2 text-xs text-fg-muted">
            <Info aria-hidden className="mt-px size-3.5 shrink-0" strokeWidth={1.75} />
            {MATERIALS_NOTE}
          </p>
        </div>
      </Reveal>
    </section>
  );
}
