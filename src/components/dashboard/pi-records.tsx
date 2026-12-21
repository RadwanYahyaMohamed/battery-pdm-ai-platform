"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Download, RefreshCw } from "lucide-react";
import type { SensorReading } from "@/types";
import { listReadingsPage, type ReadingPage } from "@/lib/services";
import { useStationStatus } from "@/hooks/use-station-status";
import {
  cairoToday,
  cairoWallTimeToUtc,
  fmt,
  fmtCairoDate,
  fmtCairoDateTime,
  fmtCairoTime,
} from "@/lib/format";
import { cn } from "@/lib/utils";
import { DataTable, type Column } from "@/components/dashboard/data-table";
import { ChartCard } from "@/components/shared/chapter";
import { StationBadge } from "./station-badge";

/** Appwrite bills one read per row returned, so the table reads 50 rows at a time, on request. */
const PAGE_SIZE = 50;
/** Appwrite stops counting matches at 5000; above that the total is shown as "5,000+". */
const COUNT_CAP = 5000;
const EXPORT_BATCH = 1000;

const nf = new Intl.NumberFormat("en-GB");
const fmtTotal = (n: number) => (n >= COUNT_CAP ? `${nf.format(COUNT_CAP)}+` : nf.format(n));

/** Cairo calendar days → UTC bounds on the Pi timestamp. "To" includes the whole day. */
function rangeToUtc(from: string, to: string) {
  const next = (d: string) => {
    const t = cairoWallTimeToUtc(d, 12);
    return cairoToday(t.getTime() + 24 * 3600 * 1000);
  };
  return {
    fromIso: from ? cairoWallTimeToUtc(from).toISOString() : undefined,
    toIso: to ? cairoWallTimeToUtc(next(to)).toISOString() : undefined,
  };
}

const COLUMNS: Column<SensorReading>[] = [
  { key: "date", header: "Date", cell: (r) => fmtCairoDate(r.timestamp), hideOnCard: true },
  {
    key: "time",
    header: "Time (Cairo)",
    hideOnCard: true,
    cell: (r) => <span className="num">{fmtCairoTime(r.timestamp)}</span>,
  },
  {
    key: "v",
    header: "Voltage (V)",
    align: "right",
    cell: (r) => <span className="num">{fmt(r.voltageV, 4)}</span>,
  },
  {
    key: "i",
    header: "Current (A)",
    align: "right",
    cell: (r) => <span className="num">{fmt(r.currentA, 5)}</span>,
  },
  {
    key: "tc",
    header: "Cell temp (°C)",
    align: "right",
    cell: (r) => <span className="num">{fmt(r.cellTempC, 2)}</span>,
  },
  {
    key: "ta",
    header: "Room temp (°C)",
    align: "right",
    cell: (r) => <span className="num">{fmt(r.ambientTempC, 2)}</span>,
  },
];

/* ------------------------------------------------------------------ */
/* Export: every row in the filtered range, not only the visible page */
/* ------------------------------------------------------------------ */

const EXPORT_HEADERS = [
  "Date (Cairo)",
  "Time (Cairo)",
  "Voltage (V)",
  "Current (A)",
  "Cell temperature (°C)",
  "Room temperature (°C)",
  "Pi timestamp (UTC)",
  "Received by Appwrite (UTC)",
  "Device",
  "Row ID",
] as const;

function exportRow(r: SensorReading): (string | number | null)[] {
  const n = (v: number) => (Number.isFinite(v) ? v : null);
  return [
    fmtCairoDate(r.timestamp),
    fmtCairoTime(r.timestamp),
    n(r.voltageV),
    n(r.currentA),
    n(r.cellTempC),
    n(r.ambientTempC),
    r.timestamp,
    r.receivedAt ?? "",
    r.deviceId,
    r.id,
  ];
}

async function fetchAll(
  fromIso: string | undefined,
  toIso: string | undefined,
  onProgress: (done: number, total: number) => void,
) {
  const all: SensorReading[] = [];
  let cursor: string | undefined;
  let total = 0;
  for (;;) {
    const page = await listReadingsPage({
      limit: EXPORT_BATCH,
      cursorAfter: cursor,
      fromIso,
      toIso,
      order: "oldest",
      withTotal: !cursor,
    });
    all.push(...page.rows);
    total = page.total ?? total;
    onProgress(all.length, total);
    if (page.rows.length < EXPORT_BATCH) break;
    cursor = page.rows.at(-1)!.id;
  }
  return all;
}

function saveBlob(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const csvCell = (v: string | number | null) => {
  if (v === null) return "";
  const s = String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

async function writeExport(kind: "xlsx" | "csv", rows: SensorReading[], name: string) {
  if (kind === "csv") {
    const lines = [
      EXPORT_HEADERS.join(","),
      ...rows.map((r) => exportRow(r).map(csvCell).join(",")),
    ];
    // BOM so Excel opens "°C" correctly.
    saveBlob(new Blob(["\uFEFF" + lines.join("\r\n")], { type: "text/csv;charset=utf-8" }), name);
    return;
  }
  const { default: writeExcelFile } = await import("write-excel-file/browser");
  const header = EXPORT_HEADERS.map((h) => ({ value: h, fontWeight: "bold" as const }));
  const body = rows.map((r) =>
    exportRow(r).map((v) =>
      v === null
        ? null
        : typeof v === "number"
          ? { value: v, type: Number }
          : { value: v, type: String },
    ),
  );
  const blob = await writeExcelFile([header, ...body], {
    columns: [
      { width: 13 },
      { width: 11 },
      { width: 12 },
      { width: 12 },
      { width: 20 },
      { width: 21 },
      { width: 30 },
      { width: 30 },
      { width: 13 },
      { width: 28 },
    ],
  }).toBlob();
  saveBlob(blob, name);
}

/* ------------------------------------------------------------------ */

export function PiRecords() {
  const station = useStationStatus();
  const today = cairoToday();

  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [page, setPage] = useState(0);
  /** cursors[n] = id of the last row on page n-1 (cursors[0] is undefined). */
  const [cursors, setCursors] = useState<(string | undefined)[]>([undefined]);
  const [rows, setRows] = useState<SensorReading[] | undefined>();
  const [total, setTotal] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [exporting, setExporting] = useState<{ done: number; total: number } | null>(null);

  const { fromIso, toIso } = useMemo(() => rangeToUtc(from, to), [from, to]);
  /** Pages already read, so "Newer" / "Older" over them costs no database reads. */
  const cache = useRef(new Map<string, Promise<ReadingPage>>());

  useEffect(() => {
    let alive = true;
    const key = `${fromIso ?? ""}|${toIso ?? ""}|${cursors[page] ?? ""}`;
    // The request itself is kept, so a re-run of this effect never reads the same page twice.
    let request = cache.current.get(key);
    if (!request) {
      // Count the matching rows only on the first page of a range; later pages keep that total.
      request = listReadingsPage({
        limit: PAGE_SIZE,
        cursorAfter: cursors[page],
        fromIso,
        toIso,
        withTotal: page === 0,
      });
      cache.current.set(key, request);
      request.catch(() => cache.current.delete(key));
    }
    request
      .then((res) => {
        if (!alive) return;
        setRows(res.rows);
        if (res.total !== null) setTotal(res.total);
        setError(null);
      })
      .catch((err: unknown) => {
        if (!alive) return;
        setError(err instanceof Error ? err.message : String(err));
        setRows([]);
      });
    return () => {
      alive = false;
    };
  }, [page, cursors, fromIso, toIso, reloadKey]);

  const resetPaging = () => {
    setPage(0);
    setCursors([undefined]);
    setRows(undefined);
  };

  const goOlder = () => {
    const last = rows?.at(-1);
    if (!last) return;
    setCursors((c) => {
      const next = c.slice(0, page + 1);
      next[page + 1] = last.id;
      return next;
    });
    setRows(undefined);
    setPage((p) => p + 1);
  };
  const goNewer = () => {
    setRows(undefined);
    setPage((p) => Math.max(0, p - 1));
  };

  const newestShown = rows?.[0]?.timestamp;
  const hasNewer =
    page === 0 &&
    !to &&
    !!station.lastSeen &&
    !!newestShown &&
    new Date(station.lastSeen).getTime() > new Date(newestShown).getTime();

  const start = page * PAGE_SIZE + 1;
  const end = page * PAGE_SIZE + (rows?.length ?? 0);
  const canOlder =
    (rows?.length ?? 0) === PAGE_SIZE && (total === null || end < total || total >= COUNT_CAP);

  const doExport = useCallback(
    async (kind: "xlsx" | "csv") => {
      setExporting({ done: 0, total: total ?? 0 });
      try {
        const all = await fetchAll(fromIso, toIso, (done, t) => setExporting({ done, total: t }));
        const range = from || to ? `_${from || "start"}_to_${to || today}` : `_${today}`;
        await writeExport(kind, all, `pi-records${range}.${kind}`);
      } catch (err) {
        setError(err instanceof Error ? err.message : String(err));
      } finally {
        setExporting(null);
      }
    },
    [fromIso, toIso, from, to, today, total],
  );

  const inputCls =
    "num h-10 rounded-pill border border-paper-line bg-paper px-3.5 text-sm text-paper-ink focus-visible:ring-2 focus-visible:ring-focus";

  return (
    <div className="flex flex-col gap-8">
      <section className="rounded-2xl bg-paper-card p-6 ring-1 ring-paper-line sm:p-8">
        <p className="text-sm text-paper-muted">Last reading received</p>
        <p className="mt-2 font-serif text-[clamp(1.75rem,1.3rem+1.8vw,2.75rem)] leading-tight text-paper-ink tabular-nums">
          {station.lastSeen
            ? fmtCairoDateTime(station.lastSeen)
            : station.state === "loading"
              ? "…"
              : "None yet"}
        </p>
        <div className="mt-4">
          <StationBadge status={station} />
        </div>
        <p className="mt-5 max-w-2xl text-sm leading-relaxed text-paper-muted">
          Every reading the Pi has sent, kept in Appwrite. The Pi sends voltage, current and two
          temperatures; health, life and fault results are not computed on these readings yet.
        </p>
      </section>

      <ChartCard
        title="Pi records"
        action={
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => void doExport("xlsx")}
              disabled={!!exporting || !rows?.length}
              className="inline-flex h-10 items-center gap-1.5 rounded-pill bg-charcoal px-4 text-sm font-semibold text-on-charcoal transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              <Download aria-hidden className="size-4" />
              Download Excel
            </button>
            <button
              type="button"
              onClick={() => void doExport("csv")}
              disabled={!!exporting || !rows?.length}
              className="inline-flex h-10 items-center gap-1.5 rounded-pill px-4 text-sm font-medium text-paper-ink ring-1 ring-paper-line-strong transition-colors hover:bg-paper-alt disabled:opacity-50"
            >
              CSV
            </button>
          </div>
        }
      >
        <div className="flex flex-col gap-5">
          <div className="flex flex-wrap items-end gap-3">
            <label className="flex flex-col gap-1.5 text-sm text-paper-muted">
              From
              <input
                type="date"
                value={from}
                max={to || today}
                onChange={(e) => {
                  setFrom(e.target.value);
                  resetPaging();
                }}
                className={inputCls}
              />
            </label>
            <label className="flex flex-col gap-1.5 text-sm text-paper-muted">
              To
              <input
                type="date"
                value={to}
                min={from || undefined}
                max={today}
                onChange={(e) => {
                  setTo(e.target.value);
                  resetPaging();
                }}
                className={inputCls}
              />
            </label>
            {(from || to) && (
              <button
                type="button"
                onClick={() => {
                  setFrom("");
                  setTo("");
                  resetPaging();
                }}
                className="h-10 rounded-pill px-3.5 text-sm font-medium text-paper-ink underline-offset-4 hover:underline"
              >
                Clear dates
              </button>
            )}
            <p className="ml-auto text-sm text-paper-muted tabular-nums" aria-live="polite">
              {exporting
                ? `Preparing file… ${nf.format(exporting.done)} of ${fmtTotal(exporting.total)} rows`
                : total !== null && rows
                  ? total === 0
                    ? "No readings in this range"
                    : `Rows ${nf.format(start)}–${nf.format(end)} of ${fmtTotal(total)} · newest first · Cairo time`
                  : "Loading…"}
            </p>
          </div>

          {hasNewer && (
            <button
              type="button"
              onClick={() => {
                cache.current.clear();
                setRows(undefined);
                setReloadKey((k) => k + 1);
              }}
              className="inline-flex items-center gap-1.5 self-start rounded-pill bg-olive/10 px-3.5 py-1.5 text-sm font-medium text-olive"
            >
              <RefreshCw aria-hidden className="size-3.5" />
              New readings arrived · show them
            </button>
          )}

          {error && (
            <p role="alert" className="text-sm text-terracotta">
              Could not load readings: {error}
            </p>
          )}

          <DataTable
            columns={COLUMNS}
            rows={rows}
            rowKey={(r) => r.id}
            cardTitle={(r) => fmtCairoDateTime(r.timestamp)}
            caption="Readings sent by the Raspberry Pi, newest first, Cairo time"
            empty="No readings in this range."
          />

          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={goNewer}
              disabled={page === 0 || !rows}
              className={cn(
                "inline-flex h-10 items-center gap-1 rounded-pill px-3.5 text-sm font-medium text-paper-ink ring-1 ring-paper-line-strong transition-colors hover:bg-paper-alt disabled:opacity-40",
              )}
            >
              <ChevronLeft aria-hidden className="size-4" />
              Newer
            </button>
            <span className="text-sm text-paper-muted tabular-nums">Page {page + 1}</span>
            <button
              type="button"
              onClick={goOlder}
              disabled={!canOlder || !rows}
              className="inline-flex h-10 items-center gap-1 rounded-pill px-3.5 text-sm font-medium text-paper-ink ring-1 ring-paper-line-strong transition-colors hover:bg-paper-alt disabled:opacity-40"
            >
              Older
              <ChevronRight aria-hidden className="size-4" />
            </button>
          </div>

          <p className="text-xs leading-relaxed text-paper-muted">
            Rows load 50 at a time, only when you open a page. Excel and CSV read every row in the
            chosen dates{total ? ` (${fmtTotal(total)} rows)` : ""}, so pick dates first for a
            smaller file.
          </p>
        </div>
      </ChartCard>
    </div>
  );
}
