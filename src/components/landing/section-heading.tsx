import { cn } from "@/lib/utils";

export function SectionHeading({
  id,
  kicker,
  title,
  lead,
  className,
  tone = "light",
}: {
  id: string;
  kicker: string;
  title: React.ReactNode;
  lead?: string;
  className?: string;
  tone?: "light" | "dark";
}) {
  return (
    <div className={cn("max-w-3xl", className)}>
      <p
        className={cn(
          "inline-flex rounded-pill px-3 py-1 text-xs font-semibold",
          tone === "dark" ? "bg-ink-muted text-on-ink" : "bg-surface text-fg shadow-1",
        )}
      >
        {kicker}
      </p>
      <h2
        id={id}
        className="mt-4 text-[clamp(2rem,1.3rem+2.6vw,3.5rem)] leading-[1.02] font-bold tracking-[-0.04em] text-balance"
      >
        {title}
      </h2>
      {lead && (
        <p
          className={cn(
            "mt-4 max-w-2xl text-base text-pretty sm:text-lg",
            tone === "dark" ? "text-on-ink-muted" : "text-fg-muted",
          )}
        >
          {lead}
        </p>
      )}
    </div>
  );
}
