import { cn } from "@/lib/utils";

export type PillTone = "ok" | "warn" | "fault" | "neutral" | "info" | "lime";

const TONES: Record<PillTone, string> = {
  ok: "bg-ok-soft text-ok-text",
  warn: "bg-warn-soft text-warn-text",
  fault: "bg-fault-soft text-fault-text",
  neutral: "bg-surface-muted text-fg-muted",
  info: "bg-indigo-soft text-fg",
  lime: "bg-lime text-on-lime",
};

/** Small rounded label (Reference C priority pill / Reference A status). */
export function StatusPill({
  tone = "neutral",
  children,
  className,
}: {
  tone?: PillTone;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-pill px-2.5 py-1 text-xs leading-none font-semibold whitespace-nowrap",
        TONES[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
