import {
  Activity,
  BrainCircuit,
  Database,
  Hourglass,
  House,
  type LucideIcon,
  Ruler,
  Settings,
  ShieldAlert,
} from "lucide-react";

export interface NavItem {
  href: string;
  label: string;
  short: string;
  icon: LucideIcon;
  /** Small factual count shown in a lime badge (never invented data). */
  badge?: number;
  /** Shown directly in the mobile bottom bar; the rest go into the "More" sheet. */
  primaryMobile?: boolean;
}

export const NAV_ITEMS: NavItem[] = [
  { href: "/", label: "Home", short: "Home", icon: House },
  {
    href: "/dashboard",
    label: "Live monitoring",
    short: "Live",
    icon: Activity,
    primaryMobile: true,
  },
  {
    href: "/fault-diagnosis",
    label: "Fault diagnosis",
    short: "Faults",
    icon: ShieldAlert,
    primaryMobile: true,
  },
  { href: "/rul", label: "RUL estimation", short: "RUL", icon: Hourglass, primaryMobile: true },
  {
    href: "/models",
    label: "Model evaluation",
    short: "Models",
    icon: BrainCircuit,
    badge: 3,
    primaryMobile: true,
  },
  { href: "/datasets", label: "Datasets & rubric", short: "Datasets", icon: Database },
  {
    href: "/calibration",
    label: "Sensor calibration",
    short: "Calibration",
    icon: Ruler,
    badge: 4,
  },
  { href: "/settings", label: "Settings & about", short: "Settings", icon: Settings },
];

export function isActive(pathname: string, href: string) {
  // Home is active only on the exact landing route, never on platform pages.
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

/** Platform pages only (everything except Home). */
export const PLATFORM_NAV_ITEMS = NAV_ITEMS.filter((n) => n.href !== "/");
