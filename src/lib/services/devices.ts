import { Query } from "appwrite";
import type { Device, DeviceStatus, ServiceResult } from "@/types";
import { appwriteConfig, tablesDB } from "@/lib/appwrite";
import { DEFAULT_DEVICE_ID, USE_MOCK_DATA } from "@/lib/config";
import { asRaw, result } from "./_shared";

/** A device is considered offline when it has not reported for this long. */
export const OFFLINE_AFTER_MS = 30_000;

export function statusFromLastSeen(lastSeen: string | null, now = Date.now()): DeviceStatus {
  if (!lastSeen) return "unknown";
  return now - new Date(lastSeen).getTime() > OFFLINE_AFTER_MS ? "offline" : "online";
}

export async function getDevice(
  deviceId = DEFAULT_DEVICE_ID,
): Promise<ServiceResult<Device | null>> {
  if (USE_MOCK_DATA) {
    return result(
      {
        deviceId,
        name: "Raspberry Pi 5 · Single-Cell 18650 Test Station",
        status: "unknown",
        lastSeen: null,
      },
      "mock",
    );
  }
  const res = await tablesDB.listRows({
    databaseId: appwriteConfig.databaseId,
    tableId: appwriteConfig.tables.devices,
    queries: [Query.equal("device_id", deviceId), Query.limit(1)],
  });
  const row = res.rows[0] ? asRaw(res.rows[0]) : undefined;
  if (!row) return result(null, "appwrite");
  const lastSeen = row.last_seen ? String(row.last_seen) : null;
  return result(
    {
      deviceId: String(row.device_id),
      name: String(row.name),
      status: statusFromLastSeen(lastSeen),
      lastSeen,
    },
    "appwrite",
  );
}
