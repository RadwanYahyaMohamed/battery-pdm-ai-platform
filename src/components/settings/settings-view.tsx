"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { useTheme } from "next-themes";
import { Cloud, Cpu, ExternalLink, ImageIcon, Layers, Palette, RefreshCw } from "lucide-react";
import { getDevice, pingAppwrite, type HealthResult } from "@/lib/services";
import { appwriteConfig, USE_MOCK_DATA } from "@/lib/config";
import { CREDITED_IMAGES } from "@/lib/images";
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
      <PlatformCard />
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
      title="Appwrite Cloud Connection"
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
              ? "Pinging Appwrite endpoint"
              : health.ok
                ? `Round trip ${health.latencyMs} ms · checked ${fmtTime(health.checkedAt)}`
                : health.message}
          </p>
        </div>
      </div>

      <dl className="mt-6 grid grid-cols-1 gap-2.5 text-sm sm:grid-cols-2">
        <DarkStat label="Project" value={appwriteConfig.projectName || PLACEHOLDER} />
        <DarkStat label="Database ID" value={appwriteConfig.databaseId} mono />
        <DarkStat label="Endpoint" value={appwriteConfig.endpoint || PLACEHOLDER} mono />
        <DarkStat
          label="Ingestion Mode"
          value={USE_MOCK_DATA ? "Standby (Replay Default)" : "Live Appwrite Ingestion"}
        />
      </dl>
      {!health?.ok && health !== null && (
        <p className="mt-4 rounded-inner bg-ink-muted p-3 text-xs text-on-ink-muted">
          Tip: verify that this hostname is registered as a{" "}
          <span className="text-on-ink">Web platform</span> in Appwrite Console (CORS).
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
        Both light and dark themes share semantic design tokens defined in{" "}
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

/* ── Hardware Station ───────────────────────────────────────── */

function DeviceCard() {
  const { data, source, loading } = useService(fetchDevice);
  const hardware = [
    ["Edge computer", "Raspberry Pi 5 (4 GB)"],
    ["Voltage / current", "INA219 (I²C 0x40 · Calibrated 28.6 mV / 1.42 mA)"],
    ["Cell surface temp", "DS18B20 (GPIO4 · Calibrated 0.175 °C · τ = 38.5 s)"],
    ["Ambient temp & RH", "DHT11 (GPIO22; GPIO17 reserved for MOSFET · 0.177 °C · 38.7% RH)"],
    ["Protection & loads", "4 A fuse · Relay + IRFZ44N · ~1.8 Ω / 10 Ω"],
    ["Target / Mounted cell", "Samsung INR18650-25R · EVE 26V mounted"],
  ];
  return (
    <Panel
      title="Edge Test Station"
      icon={Cpu}
      source={source}
      menu={false}
      className="lg:col-span-5"
    >
      <div className="flex items-center gap-3 rounded-inner bg-surface-muted p-4">
        <StatusDot status={data?.status ?? "unknown"} />
        <div className="min-w-0">
          <p className="truncate font-semibold">
            {loading ? "Checking…" : (data?.name ?? PLACEHOLDER)}
          </p>
          <p className="num truncate text-xs text-fg-muted">
            {data?.deviceId ?? PLACEHOLDER} · {STATUS_LABELS[data?.status ?? "unknown"]} · last seen{" "}
            {data?.lastSeen ? fmtDateTime(data.lastSeen) : "Awaiting cycling"}
          </p>
        </div>
      </div>
      <dl className="mt-4 flex flex-col divide-y divide-line text-sm">
        {hardware.map(([k, v]) => (
          <div key={k} className="flex justify-between gap-4 py-2.5">
            <dt className="text-fg-muted">{k}</dt>
            <dd className="text-right text-xs font-medium">{v}</dd>
          </div>
        ))}
      </dl>
    </Panel>
  );
}

/* ── Platform Summary ───────────────────────────────────────── */

function PlatformCard() {
  return (
    <Panel title="About the Platform" icon={Layers} className="lg:col-span-7" menu={false}>
      <p className="text-lg leading-snug font-semibold tracking-tight text-balance">
        Industrial Battery Predictive Maintenance &amp; Edge AI Engineering Platform
      </p>
      <p className="mt-3 text-sm leading-relaxed text-fg-muted">
        End-to-end telemetry, sensor calibration audit, physics-informed fault isolation (Track 1),
        and SOH / RUL prognostics (Track 2) for industrial lithium-ion batteries running locally on
        a Raspberry Pi 5 edge compute node and synchronized with Appwrite TablesDB &amp; Realtime.
      </p>
      <div className="mt-5 flex flex-wrap gap-2">
        <StatusPill tone="ok">3 / 3 Sensors Calibrated (929 Steady / 1,022 Logged)</StatusPill>
        <StatusPill tone="info">MATLAB-to-NumPy Parity &lt; 10⁻¹²</StatusPill>
        <StatusPill tone="lime">Appwrite TablesDB + Realtime</StatusPill>
      </div>
    </Panel>
  );
}

/* ── Image credits ──────────────────────────────────────────── */

function CreditsCard() {
  return (
    <Panel
      title="Local Photography Credits"
      icon={ImageIcon}
      className="lg:col-span-12"
      menu={false}
    >
      <p className="-mt-1 mb-4 text-sm text-fg-muted">
        All technical, industrial, and real laboratory photography is stored locally in WebP format.
        Full audit log in{" "}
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
              {img.credit.pageUrl ? (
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
              ) : (
                <p className="truncate font-semibold text-fg">“{img.credit.title}”</p>
              )}
              <p className="truncate text-fg-muted">
                {img.credit.author} · {img.credit.source}
              </p>
              {img.credit.licenseUrl ? (
                <a
                  href={img.credit.licenseUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-fg-muted underline underline-offset-2"
                >
                  {img.credit.license}
                </a>
              ) : (
                <span className="text-fg-muted">{img.credit.license}</span>
              )}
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
