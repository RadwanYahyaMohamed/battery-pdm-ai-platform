import { CheckCircle2, CircleDashed, Database, Hourglass, Loader, ShieldCheck } from "lucide-react";
import type { Status } from "@/data/project";
import { cn } from "@/lib/utils";

/**
 * Companion to <DemoBadge>: marks verified offline results, lab-calibrated measurements,
 * or explicitly states pending / in-progress engineering milestones.
 */
export type EvidenceKind = Status | "offline";

const KINDS: Record<
  EvidenceKind,
  { light: string; dark: string; icon: typeof Database; defaultLabel: string }
> = {
  offline: {
    light: "bg-indigo-soft text-fg",
    dark: "bg-indigo text-on-indigo",
    icon: Database,
    defaultLabel: "Verified Offline Benchmark",
  },
  completed: {
    light: "bg-ok-soft text-ok-text",
    dark: "bg-ok text-ink",
    icon: CheckCircle2,
    defaultLabel: "Verified",
  },
  "partially-evidenced": {
    light: "bg-lime text-on-lime",
    dark: "bg-lime text-on-lime",
    icon: ShieldCheck,
    defaultLabel: "Pre-Deployment Verified",
  },
  "in-progress": {
    light: "bg-warn-soft text-warn-text",
    dark: "bg-warn text-ink",
    icon: Loader,
    defaultLabel: "In Progress",
  },
  planned: {
    light: "bg-surface-muted text-fg-muted",
    dark: "bg-ink-muted text-on-ink",
    icon: CircleDashed,
    defaultLabel: "Next Milestone",
  },
  "planned-verify": {
    light: "bg-surface-muted text-fg-muted",
    dark: "bg-ink-muted text-on-ink",
    icon: CircleDashed,
    defaultLabel: "Scheduled",
  },
  pending: {
    light: "bg-surface-muted text-fg-muted",
    dark: "bg-ink-muted text-on-ink",
    icon: Hourglass,
    defaultLabel: "Pending",
  },
};

export function EvidenceBadge({
  kind,
  label,
  tone = "light",
  className,
}: {
  kind: EvidenceKind;
  label?: string;
  tone?: "light" | "dark";
  className?: string;
}) {
  const k = KINDS[kind];
  return (
    <span
      className={cn(
        "inline-flex max-w-full shrink-0 items-center gap-1 rounded-pill px-2.5 py-1 text-[11px] leading-tight font-semibold tracking-wide whitespace-normal uppercase sm:whitespace-nowrap",
        tone === "dark" ? k.dark : k.light,
        className,
      )}
    >
      <k.icon aria-hidden className="size-3" strokeWidth={2} />
      {label ?? k.defaultLabel}
    </span>
  );
}
