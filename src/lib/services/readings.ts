import { Query } from "appwrite";
import type { SensorReading, ServiceResult, Unsubscribe } from "@/types";
import { appwriteConfig, getRealtime, tableRowsChannel, tablesDB } from "@/lib/appwrite";
import { USE_MOCK_DATA } from "@/lib/config";
import { asRaw, result, type RawRow } from "./_shared";

const TABLE = appwriteConfig.tables.sensorReadings;

/** Maps an Appwrite row (snake_case, see docs/appwrite-schema.md) to the app type. */
function toReading(row: RawRow): SensorReading {
  return {
    id: String(row.$id),
    timestamp: String(row.timestamp),
    voltageV: Number(row.voltage_v),
    currentA: Number(row.current_a),
    cellTempC: Number(row.cell_temp_c),
    ambientTempC: Number(row.ambient_temp_c),
    deviceId: String(row.device_id),
  };
}

/**
 * Fetches live sensor readings from Appwrite `sensor_readings`.
 * Returns an empty list (zero fabricated values) when live ingestion is in standby.
 */
export async function getReadingHistory(limit = 60): Promise<ServiceResult<SensorReading[]>> {
  if (USE_MOCK_DATA) {
    return result([], "mock");
  }
  const res = await tablesDB.listRows({
    databaseId: appwriteConfig.databaseId,
    tableId: TABLE,
    queries: [Query.orderDesc("timestamp"), Query.limit(limit)],
  });
  return result(res.rows.map((r) => toReading(asRaw(r))).reverse(), "appwrite");
}

export async function getLatestReading(): Promise<ServiceResult<SensorReading | null>> {
  const { data, source } = await getReadingHistory(1);
  return result(data.at(-1) ?? null, source);
}

/**
 * Subscribes to live row create events on Appwrite `sensor_readings`.
 * No-op in standby mode so zero synthetic readings are ever injected.
 */
export function subscribeToReadings(onReading: (r: SensorReading) => void): Unsubscribe {
  if (USE_MOCK_DATA) return () => {};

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
    .catch((err: unknown) => console.error("[readings] realtime subscription failed", err));

  return () => {
    cancelled = true;
    void close?.();
  };
}
