import { Query } from "appwrite";
import type { SensorReading, ServiceResult, Unsubscribe } from "@/types";
import { appwriteConfig, getRealtime, tableRowsChannel, tablesDB } from "@/lib/appwrite";

export { isRealtimeOpen, onRealtimeConnection } from "@/lib/appwrite";
import { asRaw, result, type RawRow } from "./_shared";

const TABLE = appwriteConfig.tables.sensorReadings;

/**
 * Maps an Appwrite row (snake_case, see docs/appwrite-schema.md) to the app type.
 * `timestamp` is the Pi's own clock; if a row ever lacks it, Appwrite's `$createdAt` is used.
 */
function toReading(row: RawRow): SensorReading {
  const receivedAt = row.$createdAt ? String(row.$createdAt) : undefined;
  return {
    id: String(row.$id),
    timestamp: row.timestamp ? String(row.timestamp) : (receivedAt ?? ""),
    receivedAt,
    voltageV: Number(row.voltage_v),
    currentA: Number(row.current_a),
    cellTempC: Number(row.cell_temp_c),
    ambientTempC: Number(row.ambient_temp_c),
    deviceId: String(row.device_id),
  };
}

/**
 * Fetches live sensor readings from Appwrite `sensor_readings`.
 * Returns an empty list (zero fabricated values) until rows exist.
 */
export async function getReadingHistory(limit = 60): Promise<ServiceResult<SensorReading[]>> {
  if (!appwriteConfig.endpoint || !appwriteConfig.projectId) {
    return result([], "mock");
  }
  const res = await tablesDB.listRows({
    databaseId: appwriteConfig.databaseId,
    tableId: TABLE,
    queries: [Query.orderDesc("timestamp"), Query.limit(limit)],
  });
  return result(res.rows.map((r) => toReading(asRaw(r))).reverse(), "appwrite");
}

/** The newest reading only: one row, so one database read, and no COUNT of the table. */
export async function getLatestReading(): Promise<ServiceResult<SensorReading | null>> {
  if (!appwriteConfig.endpoint || !appwriteConfig.projectId) {
    return result(null, "mock");
  }
  const res = await tablesDB.listRows({
    databaseId: appwriteConfig.databaseId,
    tableId: TABLE,
    queries: [Query.orderDesc("timestamp"), Query.limit(1)],
    total: false,
  });
  const row = res.rows[0];
  return result(row ? toReading(asRaw(row)) : null, "appwrite");
}

export interface ReadingPageQuery {
  /** Rows per request (Appwrite allows up to 5000; keep pages small for the table). */
  limit: number;
  /** Row id to continue after (cursor pagination). */
  cursorAfter?: string;
  /** Inclusive lower bound on the Pi timestamp (ISO, UTC). */
  fromIso?: string;
  /** Exclusive upper bound on the Pi timestamp (ISO, UTC). */
  toIso?: string;
  order?: "newest" | "oldest";
  /** Ask Appwrite to count the matching rows too. Off for pages after the first. */
  withTotal?: boolean;
}

export interface ReadingPage {
  rows: SensorReading[];
  /** Number of rows matching the filter, or null when it was not asked for. */
  total: number | null;
}

/** One page of the full reading log, filtered by date, for the "Pi records" table and export. */
export async function listReadingsPage(q: ReadingPageQuery): Promise<ReadingPage> {
  const queries = [
    q.order === "oldest" ? Query.orderAsc("timestamp") : Query.orderDesc("timestamp"),
    Query.limit(q.limit),
  ];
  if (q.fromIso) queries.push(Query.greaterThanEqual("timestamp", q.fromIso));
  if (q.toIso) queries.push(Query.lessThan("timestamp", q.toIso));
  if (q.cursorAfter) queries.push(Query.cursorAfter(q.cursorAfter));
  const res = await tablesDB.listRows({
    databaseId: appwriteConfig.databaseId,
    tableId: TABLE,
    queries,
    total: q.withTotal ?? true,
  });
  return {
    rows: res.rows.map((r) => toReading(asRaw(r))),
    total: (q.withTotal ?? true) ? res.total : null,
  };
}

/**
 * Subscribes to live row create events on Appwrite `sensor_readings`.
 * `onError` fires if the Realtime socket cannot be opened, so callers can fall back to polling.
 */
export function subscribeToReadings(
  onReading: (r: SensorReading) => void,
  onError?: (err: unknown) => void,
): Unsubscribe {
  if (!appwriteConfig.endpoint || !appwriteConfig.projectId) return () => {};

  let cancelled = false;
  let close: (() => Promise<void>) | undefined;
  getRealtime()
    .subscribe(tableRowsChannel(TABLE), (event) => {
      if (event.events.some((e) => e.endsWith(".create"))) {
        onReading(toReading(asRaw(event.payload)));
      }
    })
    .then((sub) => {
      if (cancelled) void sub.unsubscribe();
      else close = sub.unsubscribe;
    })
    .catch((err: unknown) => {
      console.error("[readings] realtime subscription failed", err);
      onError?.(err);
    });

  return () => {
    cancelled = true;
    void close?.();
  };
}
