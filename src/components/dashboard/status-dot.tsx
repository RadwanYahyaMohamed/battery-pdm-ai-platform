import type { DeviceStatus } from "@/types";
import { cn } from "@/lib/utils";

const COLORS: Record<DeviceStatus, string> = {
  online: "bg-ok",
  offline: "bg-fault",
  unknown: "bg-fg-subtle",
};

const LABELS: Record<DeviceStatus, string> = {
  online: "Online",
  offline: "Offline",
  unknown: "Unknown",
};

export function StatusDot({
  status,
  className,
  pulse = status === "online",
}: {
  status: DeviceStatus;
  className?: string;
  pulse?: boolean;
}) {
  return (
    <span className={cn("relative inline-flex size-2.5 shrink-0", className)}>
      {pulse && (
        <span
          aria-hidden
          className={cn(
            "absolute inset-0 animate-ping rounded-full opacity-60 motion-reduce:hidden",
            COLORS[status],
          )}
        />
      )}
      <span className={cn("relative inline-flex size-full rounded-full", COLORS[status])} />
      <span className="sr-only">{LABELS[status]}</span>
    </span>
  );
}

export { LABELS as STATUS_LABELS };
