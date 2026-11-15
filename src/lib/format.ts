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

export const fmtTime = (iso: string | Date) => timeFmt.format(new Date(iso));
export const fmtDate = (iso: string | Date) => dateFmt.format(new Date(iso));
export const fmtDateTime = (iso: string | Date) => dateTimeFmt.format(new Date(iso));
