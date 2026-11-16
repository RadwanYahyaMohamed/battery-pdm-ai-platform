import {
  BatteryWarning,
  CircleCheck,
  CircleHelp,
  Flame,
  type LucideIcon,
  PlugZap,
  ScanEye,
  Zap,
} from "lucide-react";
import { isKnownFaultClass, type FaultClass } from "@/types";
import type { PillTone } from "@/components/dashboard/status-pill";

/** Presentation metadata for each fault class (track 1 only). */
export const FAULT_META: Record<
  FaultClass,
  { icon: LucideIcon; tone: PillTone; circle: string; description: string }
> = {
  normal: {
    icon: CircleCheck,
    tone: "ok",
    circle: "bg-ok text-white",
    description: "Readings within expected behaviour for the cell.",
  },
  overheating: {
    icon: Flame,
    tone: "fault",
    circle: "bg-fault text-white",
    description: "Cell surface temperature rising abnormally above ambient.",
  },
  overcharge: {
    icon: Zap,
    tone: "warn",
    circle: "bg-warn text-white",
    description: "Voltage exceeding the safe upper limit during charging.",
  },
  over_discharge: {
    icon: BatteryWarning,
    tone: "warn",
    circle: "bg-lavender text-on-lime",
    description: "Voltage dropping below the safe lower cut-off.",
  },
  internal_short: {
    icon: PlugZap,
    tone: "fault",
    circle: "bg-fg text-surface",
    description: "Self-discharge and heating patterns typical of a soft short.",
  },
  sensor_fault: {
    icon: ScanEye,
    tone: "neutral",
    circle: "bg-indigo text-on-indigo",
    description: "Implausible or missing sensor values (wiring, calibration).",
  },
};

type FaultMeta = (typeof FAULT_META)[FaultClass];

/** Fallback for classes that are not (yet) in the known list. */
const UNKNOWN_META: FaultMeta = {
  icon: CircleHelp,
  tone: "neutral",
  circle: "bg-surface-muted text-fg",
  description: "Class reported by the model that is not in the current class list.",
};

export function faultMeta(value: string): FaultMeta {
  return isKnownFaultClass(value) ? FAULT_META[value] : UNKNOWN_META;
}
