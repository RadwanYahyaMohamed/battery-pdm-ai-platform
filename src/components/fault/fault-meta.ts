import {
  Activity,
  BatteryWarning,
  CircleCheck,
  CircleHelp,
  type LucideIcon,
  PlugZap,
  Thermometer,
  Zap,
} from "lucide-react";
import { isKnownFaultClass, type FaultClass } from "@/types";
import type { PillTone } from "@/components/dashboard/status-pill";

/** Presentation metadata for each candidate fault class (track 1 only). */
export const FAULT_META: Record<
  FaultClass,
  { icon: LucideIcon; tone: PillTone; circle: string; description: string }
> = {
  normal: {
    icon: CircleCheck,
    tone: "ok",
    circle: "bg-ok text-white",
    description: "Battery operating condition: readings within expected behaviour for the cell.",
  },
  overdischarge: {
    icon: BatteryWarning,
    tone: "warn",
    circle: "bg-warn text-white",
    description: "Battery operating condition: discharge beyond the cell's lower limit.",
  },
  internal_short: {
    icon: PlugZap,
    tone: "fault",
    circle: "bg-fg text-surface",
    description:
      "Battery operating condition, emulated. Published data only; never tested on the rig.",
  },
  voltage_sensor_fault: {
    icon: Zap,
    tone: "neutral",
    circle: "bg-indigo text-on-indigo",
    description: "Measurement-system fault, software-injected into the voltage signal.",
  },
  current_sensor_fault: {
    icon: Activity,
    tone: "neutral",
    circle: "bg-lavender text-on-lime",
    description: "Measurement-system fault, software-injected into the current signal.",
  },
  temperature_sensor_fault: {
    icon: Thermometer,
    tone: "neutral",
    circle: "bg-surface-muted text-fg",
    description: "Measurement-system fault, software-injected into the temperature signal.",
  },
};

type FaultMeta = (typeof FAULT_META)[FaultClass];

/** Fallback for classes that are not (yet) in the known list. */
const UNKNOWN_META: FaultMeta = {
  icon: CircleHelp,
  tone: "neutral",
  circle: "bg-surface-muted text-fg",
  description: "Class reported by the model that is not in the current candidate list.",
};

export function faultMeta(value: string): FaultMeta {
  return isKnownFaultClass(value) ? FAULT_META[value] : UNKNOWN_META;
}
