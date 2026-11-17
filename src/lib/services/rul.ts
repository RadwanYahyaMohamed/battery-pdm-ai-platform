/** Track 2: Remaining Useful Life estimation. Never mixed with faults (see faults.ts). */
import { Query } from "appwrite";
import type { CapacityPoint, ModelName, RulEstimate, ServiceResult } from "@/types";
import { appwriteConfig, tablesDB } from "@/lib/appwrite";
import { USE_MOCK_DATA } from "@/lib/config";
import { mockCapacityFade, mockRulEstimates } from "@/mock";
import { asRaw, mockDelay, num, result, type RawRow } from "./_shared";

/** End-of-life thresholds declared on the poster (capacity, Ah). */
export { EOL_THRESHOLDS_AH } from "@/data/rul-results";

function toRul(row: RawRow): RulEstimate {
  return {
    id: String(row.$id),
    timestamp: String(row.timestamp),
    rulCycles: num(row.rul_cycles),
    capacityAh: num(row.capacity_ah),
    modelName: row.model_name as ModelName,
    deviceId: String(row.device_id),
  };
}

export async function getRulEstimates(limit = 20): Promise<ServiceResult<RulEstimate[]>> {
  if (USE_MOCK_DATA) {
    await mockDelay();
    return result(mockRulEstimates().slice(0, limit));
  }
  const res = await tablesDB.listRows({
    databaseId: appwriteConfig.databaseId,
    tableId: appwriteConfig.tables.rulEstimates,
    queries: [Query.orderDesc("timestamp"), Query.limit(limit)],
  });
  return result(res.rows.map((r) => toRul(asRaw(r))));
}

export async function getLatestRulEstimate(): Promise<ServiceResult<RulEstimate | null>> {
  const { data, source } = await getRulEstimates(1);
  return result(data[0] ?? null, source);
}

/** Capacity-fade curve; demo shape until NASA / rig data is loaded. */
export async function getCapacityFade(): Promise<ServiceResult<CapacityPoint[]>> {
  await mockDelay();
  return result(mockCapacityFade(), "mock");
}
