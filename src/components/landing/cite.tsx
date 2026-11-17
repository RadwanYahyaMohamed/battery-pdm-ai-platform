import type { CitedText } from "@/data/project";
import { cn } from "@/lib/utils";

/** Reference marker "[n]" that links to the numbered list in the References section. */
export function Cite({ refs, className }: { refs?: readonly number[]; className?: string }) {
  if (!refs?.length) return null;
  return (
    <span className={cn("ml-0.5 whitespace-nowrap", className)}>
      {refs.map((n) => (
        <a
          key={n}
          href={`/#ref-${n}`}
          aria-label={`Reference ${n}`}
          className="num rounded-sm px-0.5 align-super text-[0.7em] font-semibold text-indigo underline-offset-2 hover:underline"
        >
          [{n}]
        </a>
      ))}
    </span>
  );
}

/** Renders a list of cited sentences as one paragraph. */
export function CitedParagraph({ parts, className }: { parts: CitedText[]; className?: string }) {
  return (
    <p className={className}>
      {parts.map((p, i) => (
        <span key={i}>
          {p.text}
          <Cite refs={p.refs} />
          {i < parts.length - 1 ? " " : ""}
        </span>
      ))}
    </p>
  );
}
