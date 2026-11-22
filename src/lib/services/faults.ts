/** Track 1: Fault Identification. Never mixed with Track 2 RUL (see rul.ts). */
import { Query } from "appwrite";
import type { FaultPrediction, ModelName, ServiceResult } from "@/types";
import { appwriteConfig, tablesDB } from "@/lib/appwrite";
import { USE_MOCK_DATA } from "@/lib/config";
import { asRaw, num, result, type RawRow } from "./_shared";

function toFault(row: RawRow): FaultPrediction {
  return {
    id: String(row.$id),
    timestamp: String(row.timestamp),
    predictedClass: String(row.predicted_class),
    confidence: num(row.confidence),
    modelName: row.model_name as ModelName,
    deviceId: String(row.device_id),
  };
}

export async function getFaultPredictions(limit = 20): Promise<ServiceResult<FaultPrediction[]>> {
  if (USE_MOCK_DATA) {
    return result([], "mock");
  }
  const res = await tablesDB.listRows({
    databaseId: appwriteConfig.databaseId,
    tableId: appwriteConfig.tables.faultPredictions,
    queries: [Query.orderDesc("timestamp"), Query.limit(limit)],
  });
  return result(
    res.rows.map((r) => toFault(asRaw(r))),
    "appwrite",
  );
}

export async function getLatestFaultPrediction(): Promise<ServiceResult<FaultPrediction | null>> {
  const { data, source } = await getFaultPredictions(1);
  return result(data[0] ?? null, source);
}
