import {
  Activity,
  BrainCircuit,
  BriefcaseBusiness,
  Database,
  FlaskConical,
  Hourglass,
  House,
  LayoutGrid,
  type LucideIcon,
  MessageCircleQuestion,
  Ruler,
  Settings,
  ShieldAlert,
} from "lucide-react";

export interface NavItem {
  href: string;
  label: string;
  short: string;
  icon: LucideIcon;
  badge?: number;
  primaryMobile?: boolean;
}

export const NAV_ITEMS: NavItem[] = [
  { href: "/", label: "Overview", short: "Home", icon: House },
  {
    href: "/dashboard",
    label: "Telemetry Dashboard",
    short: "Dashboard",
    icon: Activity,
    primaryMobile: true,
  },
  {
    href: "/calibration",
    label: "Calibration Lab",
    short: "Calib.",
    icon: Ruler,
    primaryMobile: true,
  },
  {
    href: "/fault-diagnosis",
    label: "Fault Diagnosis",
    short: "Faults",
    icon: ShieldAlert,
    primaryMobile: true,
  },
  {
    href: "/fault-diagnosis/tester",
    label: "Fault Tester",
    short: "Tester",
    icon: FlaskConical,
  },
  { href: "/rul", label: "RUL Prognostics", short: "RUL", icon: Hourglass, primaryMobile: true },
  {
    href: "/models",
    label: "Model Benchmarks",
    short: "Models",
    icon: BrainCircuit,
  },
  { href: "/datasets", label: "Datasets & Protocol", short: "Datasets", icon: Database },
  {
    href: "/business-model",
    label: "Industrial Roadmap",
    short: "Roadmap",
    icon: BriefcaseBusiness,
  },
  { href: "/bmc", label: "BMC", short: "BMC", icon: LayoutGrid },
  { href: "/assistant", label: "Ask the Project", short: "Ask", icon: MessageCircleQuestion },
  { href: "/settings", label: "Settings & Health", short: "Settings", icon: Settings },
];

const matches = (pathname: string, href: string) =>
  pathname === href || pathname.startsWith(`${href}/`);

/** Active = this item matches and no longer (more specific) item matches too. */
export function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  if (!matches(pathname, href)) return false;
  return !NAV_ITEMS.some(
    (n) => n.href.length > href.length && n.href.startsWith(href) && matches(pathname, n.href),
  );
}

export const PLATFORM_NAV_ITEMS = NAV_ITEMS.filter((n) => n.href !== "/");
