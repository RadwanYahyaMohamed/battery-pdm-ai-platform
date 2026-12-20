import { Cpu } from "lucide-react";
import { DEFAULT_DEVICE_ID } from "@/lib/config";
import { Brand } from "./brand";
import { StationPill } from "./station-pill";
import { ThemeToggle } from "./theme-toggle";

/** Top bar inside the content shell: edge station context (left), backend mode + theme (right). */
export function Topbar() {
  return (
    <div className="flex items-center gap-3">
      <Brand tone="light" className="md:hidden" />
      <div className="hidden min-w-0 items-center gap-3 md:flex">
        <span className="grid size-11 shrink-0 place-items-center rounded-full border border-paper-line bg-paper-card text-paper-ink">
          <Cpu aria-hidden className="size-5" strokeWidth={1.5} />
        </span>
        <span className="flex min-w-0 flex-col leading-tight">
          <span className="truncate text-sm font-semibold text-paper-ink">
            Single-Cell 18650 Edge Station
          </span>
          <span className="num truncate text-xs text-paper-muted">
            Raspberry Pi 5 · {DEFAULT_DEVICE_ID}
          </span>
        </span>
      </div>

      <div className="ml-auto flex items-center gap-2">
        <StationPill />
        <ThemeToggle className="md:hidden xl:grid" />
      </div>
    </div>
  );
}
