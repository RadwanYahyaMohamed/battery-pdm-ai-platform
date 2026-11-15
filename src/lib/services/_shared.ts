import type { DataSource, ServiceResult } from "@/types";
import { USE_MOCK_DATA } from "@/lib/config";

export const currentSource: DataSource = USE_MOCK_DATA ? "mock" : "appwrite";

export const result = <T>(data: T, source: DataSource = currentSource): ServiceResult<T> => ({
  data,
  source,
});

/** Simulated network latency so loading states are visible with mock data. */
export const mockDelay = (ms = 350) => new Promise((r) => setTimeout(r, ms));

export const num = (v: unknown): number | null =>
  typeof v === "number" && Number.isFinite(v) ? v : null;

/** Appwrite rows are typed generically; services map them through this shape. */
export type RawRow = Record<string, unknown>;
export const asRaw = (row: unknown) => row as RawRow;
