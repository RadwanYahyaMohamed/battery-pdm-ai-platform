"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { useTheme } from "next-themes";
import {
  Cloud,
  Cpu,
  ExternalLink,
  GraduationCap,
  ImageIcon,
  Palette,
  RefreshCw,
} from "lucide-react";
import { getDevice, pingAppwrite, type HealthResult } from "@/lib/services";
import { appwriteConfig, USE_MOCK_DATA } from "@/lib/config";
import { CREDITED_IMAGES, IMAGES } from "@/lib/images";
import { useService } from "@/hooks/use-service";
import { fmtDateTime, fmtTime, PLACEHOLDER } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Switch } from "@/components/ui/switch";
import { Panel } from "@/components/dashboard/panel";
import { StatusDot, STATUS_LABELS } from "@/components/dashboard/status-dot";
import { StatusPill } from "@/components/dashboard/status-pill";
import { useMounted } from "@/components/layout/theme-toggle";

const fetchDevice = () => getDevice();

export function SettingsView() {
  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      <ConnectionCard />
      <AppearanceCard />
      <DeviceCard />
      <ProjectCard />
      <CreditsCard />
    </div>
  );
}

/* ── Appwrite connection health ─────────────────────────────── */

function ConnectionCard() {
  const [health, setHealth] = useState<HealthResult | null>(null);
  const [checking, setChecking] = useState(false);

  const check = useCallback(async () => {
    setChecking(true);
    setHealth(await pingAppwrite());
    setChecking(false);
  }, []);

  useEffect(() => {
    let alive = true;
    pingAppwrite().then((h) => alive && setHealth(h));
    return () => {
      alive = false;
    };
  }, []);

  const status = health === null ? "unknown" : health.ok ? "online" : "offline";

  return (
    <Panel
      tone="dark"
      title="Appwrite connection"
      icon={Cloud}
      className="lg:col-span-7"
      menu={false}
      action={
        <button
          type="button"
          onClick={check}
          disabled={checking}
          className="inline-flex h-10 items-center gap-2 rounded-pill bg-lime px-4 text-sm font-semibold text-on-lime transition-transform hover:scale-[1.02] active:scale-[0.98] disabled:opacity-70"
        >
          <RefreshCw
            aria-hidden
            className={cn("size-4", checking && "animate-spin")}
            strokeWidth={1.75}
          />
          {checking ? "Pinging…" : "Ping"}
        </button>
      }
    >
      <div className="flex items-center gap-4" aria-live="polite">
        <span
          className={cn(
            "grid size-16 shrink-0 place-items-center rounded-full",
            status === "online"
              ? "bg-ok/20"
              : status === "offline"
                ? "bg-fault/20"
                : "bg-ink-muted",
          )}
        >
          <StatusDot status={status} className="size-4" />
        </span>
        <div className="min-w-0">
          <p className="text-2xl font-semibold tracking-tight">
            {health === null ? "Checking…" : health.ok ? "Reachable" : "Unreachable"}
          </p>
          <p className="truncate text-sm text-on-ink-muted">
            {health === null
              ? "Pinging the Appwrite endpoint"
              : health.ok
                ? `Round trip ${health.latencyMs} ms · checked ${fmtTime(health.checkedAt)}`
                : health.message}
          </p>
        </div>
      </div>

      <dl className="mt-6 grid grid-cols-1 gap-2.5 text-sm sm:grid-cols-2">
        <DarkStat label="Project" value={appwriteConfig.projectName || PLACEHOLDER} />
        <DarkStat label="Project ID" value={appwriteConfig.projectId || PLACEHOLDER} mono />
        <DarkStat label="Endpoint" value={appwriteConfig.endpoint || PLACEHOLDER} mono />
        <DarkStat
          label="Data mode"
          value={
            USE_MOCK_DATA ? "Demo data (NEXT_PUBLIC_USE_MOCK_DATA=true)" : "Live Appwrite data"
          }
        />
      </dl>
      {!health?.ok && health !== null && (
        <p className="mt-4 rounded-inner bg-ink-muted p-3 text-xs text-on-ink-muted">
          Tip: add this site (e.g. <span className="text-on-ink">localhost</span>) as a{" "}
          <span className="text-on-ink">Web platform</span> in the Appwrite console, otherwise the
          browser blocks requests (CORS).
        </p>
      )}
    </Panel>
  );
}

function DarkStat({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="min-w-0 rounded-inner bg-ink-muted px-3.5 py-3">
      <dt className="text-xs text-on-ink-muted">{label}</dt>
      <dd className={cn("mt-1 truncate font-medium", mono && "num")} title={value}>
        {value}
      </dd>
    </div>
  );
}

/* ── Appearance ─────────────────────────────────────────────── */

function AppearanceCard() {
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = useMounted();
  const dark = mounted && resolvedTheme === "dark";
  return (
    <Panel title="Appearance" icon={Palette} className="lg:col-span-5" menu={false}>
      <div className="flex items-center justify-between gap-4 rounded-pill bg-surface-muted py-2 pr-2 pl-5">
        <label htmlFor="theme-switch" className="text-sm font-medium">
          Dark mode
        </label>
        <Switch
          id="theme-switch"
          checked={dark}
          onCheckedChange={(v) => setTheme(v ? "dark" : "light")}
          className="data-[state=checked]:bg-fg"
        />
      </div>
      <p className="mt-4 text-sm text-fg-muted">
        Light mode is the primary theme. Both themes use the same design tokens from{" "}
        <code className="rounded bg-surface-muted px-1.5 py-0.5 text-xs">
          src/styles/tokens.css
        </code>
        .
      </p>
      <ul className="mt-5 flex gap-2" aria-label="Accent palette">
        {[
          ["bg-lime", "Lime"],
          ["bg-lavender", "Lavender"],
          ["bg-indigo", "Indigo"],
          ["bg-orange", "Orange"],
          ["bg-fg", "Ink"],
        ].map(([cls, name]) => (
          <li key={name} className="flex flex-col items-center gap-1.5">
            <span className={cn("size-9 rounded-full shadow-1", cls)} />
            <span className="text-[11px] text-fg-muted">{name}</span>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

/* ── Device ─────────────────────────────────────────────────── */

function DeviceCard() {
  const { data, source, loading } = useService(fetchDevice);
  const hardware = [
    ["Edge computer", "Raspberry Pi 5 (4 GB)"],
    ["Voltage / current", "INA219"],
    ["Cell surface temperature", "DS18B20 (waterproof)"],
    ["Ambient temperature", "DHT11 (temperature only)"],
    ["Cell under test", "Single 18650 Li-ion"],
  ];
  return (
    <Panel title="Device" icon={Cpu} source={source} className="lg:col-span-5">
      <div className="flex items-center gap-3 rounded-inner bg-surface-muted p-4">
        <StatusDot status={data?.status ?? "unknown"} />
        <div className="min-w-0">
          <p className="truncate font-semibold">
            {loading ? "Loading…" : (data?.name ?? PLACEHOLDER)}
          </p>
          <p className="num truncate text-xs text-fg-muted">
            {data?.deviceId ?? PLACEHOLDER} · {STATUS_LABELS[data?.status ?? "unknown"]} · last seen{" "}
            {data?.lastSeen ? fmtDateTime(data.lastSeen) : PLACEHOLDER}
          </p>
        </div>
      </div>
      <dl className="mt-4 flex flex-col divide-y divide-line text-sm">
        {hardware.map(([k, v]) => (
          <div key={k} className="flex justify-between gap-4 py-2.5">
            <dt className="text-fg-muted">{k}</dt>
            <dd className="text-right font-medium">{v}</dd>
          </div>
        ))}
        <div className="flex justify-between gap-4 py-2.5">
          <dt className="text-fg-muted">Firmware / model version</dt>
          <dd className="font-medium text-fg-muted">TBD</dd>
        </div>
      </dl>
    </Panel>
  );
}

/* ── Project ────────────────────────────────────────────────── */

function ProjectCard() {
  return (
    <Panel title="About the project" icon={GraduationCap} className="lg:col-span-7" menu={false}>
      <p className="text-lg leading-snug font-semibold tracking-tight text-balance">
        A Predictive Maintenance System for Industrial Batteries Using Edge AI for Fault Diagnosis
        and Remaining Useful Life Estimation
      </p>
      <p className="mt-3 text-sm text-fg-muted">
        ISEF 2026 research project EBED-10 (Embedded Systems). A single-cell 18650 test station is
        built around a Raspberry Pi 5, which measures voltage, current and temperature and is
        designed to run two separately trained models at the edge: fault diagnosis and RUL
        estimation. Results can be sent to Appwrite for this dashboard.
      </p>
      <div className="mt-5 flex flex-wrap items-center gap-3">
        <ul className="flex -space-x-3" aria-label="Team members">
          {[0, 1].map((i) => (
            <li key={i}>
              <Image
                src={IMAGES.avatarPlaceholder.src}
                alt=""
                width={44}
                height={44}
                unoptimized
                className="size-11 rounded-full ring-4 ring-surface"
              />
            </li>
          ))}
        </ul>
        <span className="text-sm text-fg-muted">
          Radwan Yahia Mohamed and Amr Mousa · Academic supervision: Assiut University
        </span>
      </div>
      <div className="mt-5 flex flex-wrap gap-2">
        <StatusPill tone="info">ICT · IoT · AI</StatusPill>
        <StatusPill tone="neutral">Wireless cloud transfer</StatusPill>
        <StatusPill tone="lime">ISEF 2026 · EBED-10</StatusPill>
      </div>
    </Panel>
  );
}

/* ── Image credits ──────────────────────────────────────────── */

function CreditsCard() {
  return (
    <Panel title="Image credits" icon={ImageIcon} className="lg:col-span-12" menu={false}>
      <p className="-mt-1 mb-4 text-sm text-fg-muted">
        All photos are free-license images (CC0, Public Domain Mark, CC BY or the Unsplash License).
        Licenses were verified on each source page. Images were resized and converted to WebP. Full
        list in{" "}
        <code className="rounded bg-surface-muted px-1.5 py-0.5 text-xs">
          docs/image-credits.md
        </code>
        .
      </p>
      <ul className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 xl:grid-cols-4">
        {CREDITED_IMAGES.map((img) => (
          <li
            key={img.src}
            className="flex items-center gap-3 rounded-inner bg-surface-muted p-2.5"
          >
            <Image
              src={img.src}
              alt=""
              width={56}
              height={56}
              sizes="56px"
              className="size-14 shrink-0 rounded-control object-cover"
            />
            <div className="min-w-0 text-xs">
              <a
                href={img.credit.pageUrl}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1 truncate font-semibold text-fg underline-offset-4 hover:underline"
              >
                <span className="truncate">“{img.credit.title}”</span>
                <ExternalLink aria-hidden className="size-3 shrink-0" />
                <span className="sr-only">(opens in a new tab)</span>
              </a>
              <p className="truncate text-fg-muted">
                {img.credit.author} · {img.credit.source}
              </p>
              <a
                href={img.credit.licenseUrl}
                target="_blank"
                rel="noreferrer"
                className="text-fg-muted underline underline-offset-2"
              >
                {img.credit.license}
              </a>
              {img.credit.attributionRequired && (
                <span className="ml-1.5 font-medium text-fg">· attribution</span>
              )}
            </div>
          </li>
        ))}
      </ul>
    </Panel>
  );
}
