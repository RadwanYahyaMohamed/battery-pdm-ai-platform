"use client";

import { Database, FlaskConical, MoreVertical } from "lucide-react";
import type { DataSource } from "@/types";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { appwriteConfig } from "@/lib/config";

/** The ⋮ menu on each card showing the verified data origin. */
export function PanelMenu({ source, tone }: { source?: DataSource; tone: "light" | "dark" }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label="Card options"
        className={cn(
          "grid size-8 place-items-center rounded-full transition-colors duration-150",
          tone === "dark"
            ? "text-on-ink-muted hover:bg-ink-muted hover:text-on-ink"
            : "text-fg-muted hover:bg-surface-muted hover:text-fg",
        )}
      >
        <MoreVertical className="size-4" strokeWidth={1.75} />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60 rounded-inner p-1.5">
        <DropdownMenuLabel className="text-xs text-fg-muted">Data origin</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {source === "replay" ? (
          <DropdownMenuItem disabled className="gap-2 opacity-100">
            <Database className="size-4" strokeWidth={1.5} />
            Offline Dataset Replay (Verified)
          </DropdownMenuItem>
        ) : source === "mock" ? (
          <DropdownMenuItem disabled className="gap-2 opacity-100">
            <FlaskConical className="size-4" strokeWidth={1.5} />
            Standby · Awaiting Rig Telemetry
          </DropdownMenuItem>
        ) : (
          <DropdownMenuItem disabled className="gap-2 opacity-100">
            <Database className="size-4" strokeWidth={1.5} />
            Appwrite · {appwriteConfig.projectName || "project"}
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
