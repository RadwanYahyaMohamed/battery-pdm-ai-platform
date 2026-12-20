/** Track 2: Remaining Useful Life Estimation. Never mixed with Track 1 Faults (see faults.ts). */
import { Query } from "appwrite";
import type {
  CapacityPoint,
  EdgeRulRecord,
  EdgeSourceLabel,
  ModelName,
  RulEstimate,
  ServiceResult,
} from "@/types";
import { appwriteConfig, tablesDB } from "@/lib/appwrite";
import { USE_MOCK_DATA } from "@/lib/config";
import { REPLAY_PROFILES } from "@/data/replay-profiles";
import { asRaw, num, result, type RawRow } from "./_shared";

export { EOL_THRESHOLDS_AH } from "@/data/rul-results";

function toEdgeSource(value: unknown): EdgeSourceLabel {
  const s = String(value ?? "").toUpperCase();
  if (s === "REPLAY" || s === "RIG" || s === "DEMO" || s === "SYNTHETIC") {
    return s;
  }
  return "DEMO";
}

function toEdgeRul(row: RawRow): EdgeRulRecord {
  return {
    id: String(row.$id),
    timestamp: String(row.timestamp),
    sourceLabel: toEdgeSource(row.source_label),
    cellId: String(row.cell_id ?? ""),
    deviceId: String(row.device_id ?? ""),
    dischargeNo: Number(row.discharge_no ?? 0),
    efc: Number(row.efc ?? 0),
    sohMeasured: num(row.soh_measured),
    sohVoltage: num(row.soh_voltage),
    risk: String(row.risk ?? "UNKNOWN"),
    status: String(row.status ?? "HISTORY"),
    rulEfc: num(row.rul_efc),
    rulLoEfc: num(row.rul_lo_efc),
    rulHiEfc: num(row.rul_hi_efc),
    rulIsLowerLimit: Boolean(row.rul_is_lower_limit),
    reason: String(row.reason ?? ""),
    modelName: String(row.model_name ?? "TREND-W"),
    modelVersion: String(row.model_version ?? ""),
    piLatencyMs: num(row.pi_latency_ms),
  };
}

export async function getEdgeRulRecords(limit = 20): Promise<ServiceResult<EdgeRulRecord[]>> {
  if (!appwriteConfig.endpoint || !appwriteConfig.projectId) {
    return result([], "mock");
  }
  const res = await tablesDB.listRows({
    databaseId: appwriteConfig.databaseId,
    tableId: appwriteConfig.tables.edgeRulRecords,
    // `timestamp` is the Pi's upload time (1 s resolution): a replay run uploads many
    // discharges in the same second, so break ties by discharge number.
    queries: [Query.orderDesc("timestamp"), Query.orderDesc("discharge_no"), Query.limit(limit)],
  });
  return result(
    res.rows.map((r) => toEdgeRul(asRaw(r))),
    "appwrite",
  );
}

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
