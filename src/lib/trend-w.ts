/**
 * Exact browser-side TypeScript port of the 735 B deployed TREND-W model
 * (pi/bpm_final/system.py + pi/battery_rul/tdist.py, matching MATLAB finalsys_deployed.m).
 */

export interface TrendWModel {
  method: string;
  version: string;
  W: number;
  Lmax: number;
  tmin: number;
  tmax: number;
  p1min: number;
  p1max: number;
  s1_a: number;
  s1_b: number;
  s1_pool_a: number;
  s1_pool_b: number;
  H_EOL: number;
  K_REF: number;
  MIN_ROW: number;
  WIN_MIN_N: number;
  WIN_MIN_SPAN: number;
  TREND_CONF: number;
  RANGE_T: number;
  RISK_OK: number;
  RISK_WATCH: number;
  V_CUTOFF: number;
  V_START_MIN: number;
  n_train_cells: number;
  stage1_cells: string;
}

export type TrendWStatus = "OK" | "HISTORY" | "TREND" | "TEMP" | "RANGE";
export type RiskTier = "OK" | "WATCH" | "REPLACE-SOON";

export interface ModelScore {
  mae: number | null;
  bias: number | null;
}

export interface CellMeta {
  cellId: string;
  cohort: "samsung" | "nasa";
  group: string;
  eolEfc: number | null;
  totalEfc: number | null;
  freshCapAh?: number | null;
  nRows: number;
  rightCensored: boolean;
  metrics: Record<string, ModelScore>;
  checkpoints: {
    "25": Record<string, number | null>;
    "50": Record<string, number | null>;
    "75": Record<string, number | null>;
  };
}

export interface ExplorerIndex {
  generatedNote: string;
  samsung: CellMeta[];
  nasa: CellMeta[];
}

export interface ExplorerRow {
  efc: number | null;
  rulTrue: number | null;
  health: number | null;
  sohV?: number | null;
  rf: number | null;
  svr: number | null;
  ann: number | null;
  ens?: number | null;
  base: number | null;
  tw: number | null;
  twLo?: number | null;
  twHi?: number | null;
  twStatus: string;
  mla?: number | null;
  pf?: number | null;
}

export interface TrendWResult {
  dischargeNo: number;
  efc: number;
  sohMeasured: number;
  sohVoltage: number;
  risk: RiskTier;
  status: TrendWStatus;
  reason: string;
  rulEfc: number | null;
  rulLoEfc: number | null;
  rulHiEfc: number | null;
  rulIsLowerLimit: boolean;
  slope: number | null;
  slopeSe: number | null;
  upperSlope: number | null;
  interceptHealth: number | null;
  windowPoints: number;
  windowSpanEfc: number;
  runtimeMs: number;
}

export const TREND_W_REASONS: Record<TrendWStatus, string> = {
  OK: "Remaining life estimated from this cell's own trailing health trend.",
  HISTORY:
    "Insufficient history: first 5 discharges set reference, answers start at discharge 10, and the trailing W = 10 EFC window needs ≥ 5 points spanning ≥ 70% of W.",
  TREND:
    "Health is not declining with 90% confidence yet (expected on fresh or plateauing cells); no RUL number is emitted.",
  TEMP: "Start temperature T_start lies outside the validated operating envelope (17.1–39.9 °C); repeat health check in room conditions.",
  RANGE:
    "Relative voltage-curve timing rel_t (3.8 V → 3.4 V) falls outside the validated training domain (0.456–1.095).",
};

/* ── Exact Student-t quantile (matches pi/battery_rul/tdist.py) ── */

const LANCZOS_COEFFS = [
  0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313,
  -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6,
  1.5056327351493116e-7,
];

function lgamma(z: number): number {
  if (z < 0.5) {
    return Math.log(Math.PI / Math.sin(Math.PI * z)) - lgamma(1 - z);
  }
  const g = 7;
  const zm = z - 1;
  let x = LANCZOS_COEFFS[0];
  for (let i = 1; i < LANCZOS_COEFFS.length; i++) {
    x += LANCZOS_COEFFS[i] / (zm + i);
  }
  const t = zm + g + 0.5;
  return 0.5 * Math.log(2 * Math.PI) + (zm + 0.5) * Math.log(t) - t + Math.log(x);
}

function betacf(a: number, b: number, x: number): number {
  const tiny = 1e-300;
  const qab = a + b;
  const qap = a + 1.0;
  const qam = a - 1.0;
  let c = 1.0;
  let d = 1.0 - (qab * x) / qap;
  if (Math.abs(d) < tiny) d = tiny;
  d = 1.0 / d;
  let h = d;
  for (let m = 1; m < 1000; m++) {
    const m2 = 2 * m;
    let aa = (m * (b - m) * x) / ((qam + m2) * (a + m2));
    d = 1.0 + aa * d;
    if (Math.abs(d) < tiny) d = tiny;
    c = 1.0 + aa / c;
    if (Math.abs(c) < tiny) c = tiny;
    d = 1.0 / d;
    h *= d * c;

    aa = (-(a + m) * (qab + m) * x) / ((a + m2) * (qap + m2));
    d = 1.0 + aa * d;
    if (Math.abs(d) < tiny) d = tiny;
    c = 1.0 + aa / c;
    if (Math.abs(c) < tiny) c = tiny;
    d = 1.0 / d;
    const delta = d * c;
    h *= delta;
    if (Math.abs(delta - 1.0) < 1e-16) break;
  }
  return h;
}

function betainc(a: number, b: number, x: number): number {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  const lbt = lgamma(a + b) - lgamma(a) - lgamma(b) + a * Math.log(x) + b * Math.log(1 - x);
  const bt = Math.exp(lbt);
  if (x < (a + 1) / (a + b + 2)) {
    return (bt * betacf(a, b, x)) / a;
  }
  return 1 - (bt * betacf(b, a, 1 - x)) / b;
}

function tCdf(t: number, dof: number): number {
  const x = dof / (dof + t * t);
  const tail = 0.5 * betainc(dof / 2, 0.5, x);
  return t >= 0 ? 1 - tail : tail;
}

const tPpfCache = new Map<string, number>();

export function tPpf(p: number, dof: number): number {
  const key = `${p}|${dof}`;
  const cached = tPpfCache.get(key);
  if (cached !== undefined) return cached;
  if (p === 0.5) return 0;
  if (p < 0.5) return -tPpf(1 - p, dof);
  let lo = 0;
  let hi = 1;
  while (tCdf(hi, dof) < p) hi *= 2;
  for (let iter = 0; iter < 200; iter++) {
    const mid = 0.5 * (lo + hi);
    if (mid === lo || mid === hi) break;
    if (tCdf(mid, dof) < p) lo = mid;
    else hi = mid;
  }
  const res = 0.5 * (lo + hi);
  tPpfCache.set(key, res);
  return res;
}

/* ── Live TREND-W Evaluation at a Chosen Discharge Index ─────── */

export function evaluateTrendW(
  rows: ExplorerRow[],
  index: number,
  model: TrendWModel,
  opts: { tStartC: number; relT: number },
): TrendWResult {
  const t0 = performance.now();
  const clampedIdx = Math.max(0, Math.min(index, rows.length - 1));
  const current = rows[clampedIdx];
  const eNow = current?.efc ?? 0;
  const hNow = current?.health ?? 1;
  const n = clampedIdx + 1;

  const sohVoltage = model.s1_a + model.s1_b * opts.relT;
  const risk: RiskTier =
    hNow >= model.RISK_OK ? "OK" : hNow >= model.RISK_WATCH ? "WATCH" : "REPLACE-SOON";

  const W = model.W;
  const winEfc: number[] = [];
  const winH: number[] = [];
  for (let j = 0; j <= clampedIdx; j++) {
    const ej = rows[j].efc;
    const hj = rows[j].health;
    if (
      ej !== null &&
      hj !== null &&
      Number.isFinite(ej) &&
      Number.isFinite(hj) &&
      ej >= eNow - W
    ) {
      winEfc.push(ej);
      winH.push(hj);
    }
  }

  const winN = winEfc.length;
  const span = winN > 0 ? eNow - winEfc[0] : 0;

  let status: TrendWStatus = "OK";
  let slope: number | null = null;
  let slopeSe: number | null = null;
  let upperSlope: number | null = null;
  let interceptHealth: number | null = null;
  let rulEfc: number | null = null;
  let rulLoEfc: number | null = null;
  let rulHiEfc: number | null = null;
  let rulIsLowerLimit = false;

  if (
    n < model.K_REF ||
    n < model.MIN_ROW ||
    winN < model.WIN_MIN_N ||
    span < model.WIN_MIN_SPAN * W
  ) {
    status = "HISTORY";
  } else {
    const xs = winEfc.map((e) => e - eNow);
    const ys = winH;
    const m = xs.length;
    const mx = xs.reduce((acc, v) => acc + v, 0) / m;
    const my = ys.reduce((acc, v) => acc + v, 0) / m;
    let sxx = 0;
    let sxy = 0;
    for (let k = 0; k < m; k++) {
      const dx = xs[k] - mx;
      sxx += dx * dx;
      sxy += dx * (ys[k] - my);
    }
    if (sxx <= 0 || m <= 2) {
      status = "TREND";
    } else {
      const b = sxy / sxx;
      const a = my - b * mx;
      let sse = 0;
      for (let k = 0; k < m; k++) {
        const res = ys[k] - (a + b * xs[k]);
        sse += res * res;
      }
      const dof = Math.max(m - 2, 1);
      const se = Math.sqrt(sse / dof / sxx);
      const upper = b + tPpf(model.TREND_CONF, dof) * se;

      slope = b;
      slopeSe = se;
      upperSlope = upper;
      interceptHealth = a;

      if (!(Number.isFinite(upper) && upper < 0)) {
        status = "TREND";
      } else if (
        Number.isFinite(opts.tStartC) &&
        Number.isFinite(model.tmin) &&
        (opts.tStartC < model.tmin || opts.tStartC > model.tmax)
      ) {
        status = "TEMP";
      } else if (opts.relT < model.p1min || opts.relT > model.p1max) {
        status = "RANGE";
      }

      if (status === "OK") {
        const gap = model.H_EOL - a;
        const L = model.Lmax;
        const rul = Math.min(L, Math.max(1.0, gap / b));
        const tq = tPpf(model.RANGE_T, dof);
        const lo = Math.min(L, Math.max(1.0, gap / (b - tq * se)));
        const sFlat = b + tq * se;
        const hi = sFlat < 0 ? Math.min(L, Math.max(1.0, gap / sFlat)) : L;
        rulEfc = rul;
        rulLoEfc = lo;
        rulHiEfc = hi;
        rulIsLowerLimit = rul >= L;
      }
    }
  }

  const runtimeMs = performance.now() - t0;

  return {
    dischargeNo: n,
    efc: eNow,
    sohMeasured: hNow,
    sohVoltage,
    risk,
    status,
    reason: TREND_W_REASONS[status],
    rulEfc,
    rulLoEfc,
    rulHiEfc,
    rulIsLowerLimit,
    slope,
    slopeSe,
    upperSlope,
    interceptHealth,
    windowPoints: winN,
    windowSpanEfc: span,
    runtimeMs,
  };
}
