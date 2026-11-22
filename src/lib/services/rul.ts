/** Track 2: Remaining Useful Life Estimation. Never mixed with Track 1 Faults (see faults.ts). */
import { Query } from "appwrite";
import type { CapacityPoint, ModelName, RulEstimate, ServiceResult } from "@/types";
import { appwriteConfig, tablesDB } from "@/lib/appwrite";
import { USE_MOCK_DATA } from "@/lib/config";
import { REPLAY_PROFILES } from "@/data/replay-profiles";
import { asRaw, num, result, type RawRow } from "./_shared";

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
    return result([], "mock");
  }
  const res = await tablesDB.listRows({
    databaseId: appwriteConfig.databaseId,
    tableId: appwriteConfig.tables.rulEstimates,
    queries: [Query.orderDesc("timestamp"), Query.limit(limit)],
  });
  return result(
    res.rows.map((r) => toRul(asRaw(r))),
    "appwrite",
  );
}

export async function getLatestRulEstimate(): Promise<ServiceResult<RulEstimate | null>> {
  const { data, source } = await getRulEstimates(1);
  return result(data[0] ?? null, source);
}

/** Verified offline NASA B0005 capacity-fade replay trajectory. */
export async function getCapacityFade(): Promise<ServiceResult<CapacityPoint[]>> {
  const nasa = REPLAY_PROFILES[0];
  return result(
    nasa.checkpoints.map((c) => ({ cycle: c.efc, capacityAh: c.capacityAh })),
    "replay",
  );
}
