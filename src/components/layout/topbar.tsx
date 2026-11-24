import { Cpu } from "lucide-react";
import { USE_MOCK_DATA, DEFAULT_DEVICE_ID } from "@/lib/config";
import { cn } from "@/lib/utils";
import { Brand } from "./brand";
import { ThemeToggle } from "./theme-toggle";

/** Top bar inside the content shell: edge station context (left), backend mode + theme (right). */
export function Topbar() {
  return (
    <div className="flex items-center gap-3">
      <Brand tone="light" className="md:hidden" />
      <div className="hidden min-w-0 items-center gap-3 md:flex">
        <span className="grid size-11 shrink-0 place-items-center rounded-full bg-surface shadow-1">
          <Cpu aria-hidden className="size-5" strokeWidth={1.5} />
        </span>
        <span className="flex min-w-0 flex-col leading-tight">
          <span className="truncate text-sm font-semibold">Single-Cell 18650 Edge Station</span>
          <span className="num truncate text-xs text-fg-muted">
            Raspberry Pi 5 · {DEFAULT_DEVICE_ID}
          </span>
        </span>
      </div>

      <div className="ml-auto flex items-center gap-2">
        <span
          className={cn(
            "inline-flex h-11 items-center gap-2 rounded-pill px-4 text-sm font-medium shadow-1",
            USE_MOCK_DATA ? "bg-indigo-soft text-fg" : "bg-surface text-fg",
          )}
        >
          <span
            aria-hidden
            className={cn("size-2 rounded-full", USE_MOCK_DATA ? "bg-indigo" : "bg-ok")}
          />
          <span className="hidden sm:inline">
            {USE_MOCK_DATA ? "Replay · Edge Rig Ready (3/3)" : "Live · Appwrite"}
          </span>
          <span className="sm:hidden">{USE_MOCK_DATA ? "Replay" : "Live"}</span>
        </span>
        <ThemeToggle className="md:hidden xl:grid" />
      </div>
    </div>
  );
}
