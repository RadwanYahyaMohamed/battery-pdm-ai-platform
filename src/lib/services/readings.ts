import { Query } from "appwrite";
import type { SensorReading, ServiceResult, Unsubscribe } from "@/types";
import { appwriteConfig, getRealtime, tableRowsChannel, tablesDB } from "@/lib/appwrite";
import { USE_MOCK_DATA } from "@/lib/config";
import { mockLatestReading, mockReadingHistory, mockReadingStream } from "@/mock";
import { asRaw, mockDelay, result, type RawRow } from "./_shared";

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

export async function getReadingHistory(limit = 60): Promise<ServiceResult<SensorReading[]>> {
  if (USE_MOCK_DATA) {
    await mockDelay();
    return result(mockReadingHistory().slice(-limit));
  }
  const res = await tablesDB.listRows({
    databaseId: appwriteConfig.databaseId,
    tableId: TABLE,
    queries: [Query.orderDesc("timestamp"), Query.limit(limit)],
  });
  return result(res.rows.map((r) => toReading(asRaw(r))).reverse());
}

export async function getLatestReading(): Promise<ServiceResult<SensorReading | null>> {
  if (USE_MOCK_DATA) {
    await mockDelay();
    return result(mockLatestReading());
  }
  const { data } = await getReadingHistory(1);
  return result(data.at(-1) ?? null);
}

/**
 * Pushes every new reading to `onReading`. Uses Appwrite Realtime when live,
 * a 2 s simulated stream when mock data is active. Returns an unsubscribe function.
 */
export function subscribeToReadings(onReading: (r: SensorReading) => void): Unsubscribe {
  if (USE_MOCK_DATA) return mockReadingStream(onReading);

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
