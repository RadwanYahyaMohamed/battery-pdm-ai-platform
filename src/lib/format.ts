/** Placeholder for any value that has not been measured yet. Never invent numbers. */
export const PLACEHOLDER = "—";

export function fmt(value: number | null | undefined, digits = 2): string {
  if (value === null || value === undefined || !Number.isFinite(value)) return PLACEHOLDER;
  return value.toFixed(digits);
}

export function fmtPercent(fraction: number | null | undefined, digits = 1): string {
  if (fraction === null || fraction === undefined) return PLACEHOLDER;
  return `${(fraction * 100).toFixed(digits)}%`;
}

export function fmtSigned(value: number, digits = 2): string {
  const s = value.toFixed(digits);
  return value > 0 ? `+${s}` : value < 0 ? s.replace("-", "−") : s;
}

const timeFmt = new Intl.DateTimeFormat("en-GB", {
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
});
const dateFmt = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric",
});
const dateTimeFmt = new Intl.DateTimeFormat("en-GB", {
  day: "2-digit",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
});

/* ------------------------------------------------------------------ */
/* Cairo time. The station is in Egypt, so every Pi timestamp is shown */
/* in Africa/Cairo, whatever time zone the visitor's browser uses.     */
/* ------------------------------------------------------------------ */

export const CAIRO_TZ = "Africa/Cairo";

const cairoDateFmt = new Intl.DateTimeFormat("en-GB", {
  timeZone: CAIRO_TZ,
  day: "numeric",
  month: "short",
  year: "numeric",
});
const cairoTimeFmt = new Intl.DateTimeFormat("en-GB", {
  timeZone: CAIRO_TZ,
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hourCycle: "h23",
});
const cairoPartsFmt = new Intl.DateTimeFormat("en-GB", {
  timeZone: CAIRO_TZ,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hourCycle: "h23",
});

/** "20 Dec 2026" in Cairo time. */
export const fmtCairoDate = (iso: string | Date) => cairoDateFmt.format(new Date(iso));
/** "20:23:39" in Cairo time. */
export const fmtCairoTime = (iso: string | Date) => cairoTimeFmt.format(new Date(iso));
/** "20 Dec 2026 · 20:23:39" in Cairo time. */
export const fmtCairoDateTime = (iso: string | Date) =>
  `${fmtCairoDate(iso)} · ${fmtCairoTime(iso)}`;

function cairoParts(ms: number) {
  const p = Object.fromEntries(
    cairoPartsFmt.formatToParts(new Date(ms)).map((x) => [x.type, x.value]),
  ) as Record<string, string>;
  return {
    y: Number(p.year),
    m: Number(p.month),
    d: Number(p.day),
    h: Number(p.hour),
    min: Number(p.minute),
    s: Number(p.second),
  };
}

/** Today's date in Cairo as "YYYY-MM-DD". */
export function cairoToday(now = Date.now()): string {
  const { y, m, d } = cairoParts(now);
  return `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

/**
 * The UTC instant of a Cairo wall-clock time on a "YYYY-MM-DD" date.
 * Egypt uses daylight saving, so the offset is looked up for that date, not hard-coded.
 */
export function cairoWallTimeToUtc(date: string, h = 0, min = 0, s = 0): Date {
  const [y, m, d] = date.split("-").map(Number);
  const wall = Date.UTC(y, m - 1, d, h, min, s);
  let guess = wall;
  for (let i = 0; i < 2; i++) {
    const p = cairoParts(guess);
    const shown = Date.UTC(p.y, p.m - 1, p.d, p.h, p.min, p.s);
    guess += wall - shown;
  }
  return new Date(guess);
}

export const fmtTime = (iso: string | Date) => timeFmt.format(new Date(iso));
export const fmtDate = (iso: string | Date) => dateFmt.format(new Date(iso));
export const fmtDateTime = (iso: string | Date) => dateTimeFmt.format(new Date(iso));
