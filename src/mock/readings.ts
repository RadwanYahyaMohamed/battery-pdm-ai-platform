/**
 * DEMO DATA ONLY. Physically plausible single 18650 cell under a ~1 A
 * constant-current discharge (≈0.4–0.5 C for a 2.0–2.6 Ah cell).
 *  - voltage: 4.20 V → ~3.30 V, slowly decreasing, ±3 mV noise
 *  - current: 1.00 A ± 15 mA
 *  - cell surface temperature: ambient + 2…7 °C, rising with depth of discharge
 *  - ambient temperature: 24–26 °C (DHT11 resolution 1 °C, reported as integer)
 */
import type { SensorReading, Unsubscribe } from "@/types";
import { DEFAULT_DEVICE_ID } from "@/lib/config";
import { mulberry32, round } from "./random";

export const MOCK_INTERVAL_MS = 2000;
const HISTORY_POINTS = 60;
/** One sample every 2 s → a full 1 A discharge of a ~2 Ah cell takes ~3600 samples (≈2 h). */
const TOTAL_STEPS = 3600;

/** Open-circuit-like discharge curve for a Li-ion cell, soc 1 → 0. */
function voltageAt(soc: number): number {
  // knee near full, long plateau, steep drop near empty
  return 3.3 + 0.62 * soc + 0.18 * Math.exp(-(1 - soc) * 14) - 0.22 * Math.exp(-soc * 9);
}

function makeReading(step: number, rnd: () => number, at: Date): SensorReading {
  const soc = Math.max(0.04, 1 - (step % TOTAL_STEPS) / TOTAL_STEPS);
  const ambient = 24.6 + Math.sin(step / 600) * 0.6 + (rnd() - 0.5) * 0.4;
  const cell = ambient + 2 + (1 - soc) * 4.5 + (rnd() - 0.5) * 0.25;
  return {
    id: `mock-${step}`,
    timestamp: at.toISOString(),
    voltageV: round(voltageAt(soc) - 0.06 + (rnd() - 0.5) * 0.006, 3),
    currentA: round(1.0 + (rnd() - 0.5) * 0.03, 3),
    cellTempC: round(cell, 2),
    ambientTempC: Math.round(ambient),
    deviceId: DEFAULT_DEVICE_ID,
  };
}

/** Shared demo clock so history and the live stream line up. */
/** Start mid-discharge (~30 % state of charge). */
const state = { step: 2500, rnd: mulberry32(1865) };

export function mockReadingHistory(now = new Date()): SensorReading[] {
  const rnd = mulberry32(1865);
  const start = state.step - HISTORY_POINTS;
  return Array.from({ length: HISTORY_POINTS }, (_, i) => {
    const at = new Date(now.getTime() - (HISTORY_POINTS - 1 - i) * MOCK_INTERVAL_MS);
    return makeReading(Math.max(0, start + i), rnd, at);
  });
}

export function mockLatestReading(now = new Date()): SensorReading {
  return makeReading(state.step, mulberry32(state.step), now);
}

export function mockReadingStream(onReading: (r: SensorReading) => void): Unsubscribe {
  const id = setInterval(() => {
    state.step += 1;
    onReading(makeReading(state.step, state.rnd, new Date()));
  }, MOCK_INTERVAL_MS);
  return () => clearInterval(id);
}
