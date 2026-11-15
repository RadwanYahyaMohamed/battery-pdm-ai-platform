/** Track 1: fault identification. Never mixed with RUL (see rul.ts). */
import { Query } from "appwrite";
import type {
  FaultClass,
  FaultModelMetrics,
  FaultPrediction,
  ModelName,
  ServiceResult,
} from "@/types";
import { appwriteConfig, tablesDB } from "@/lib/appwrite";
import { USE_MOCK_DATA } from "@/lib/config";
import { mockFaultMetrics, mockFaultPredictions } from "@/mock";
import { asRaw, mockDelay, num, result, type RawRow } from "./_shared";

function toFault(row: RawRow): FaultPrediction {
  return {
    id: String(row.$id),
    timestamp: String(row.timestamp),
    predictedClass: row.predicted_class as FaultClass,
    confidence: num(row.confidence),
    modelName: row.model_name as ModelName,
    deviceId: String(row.device_id),
  };
}

export async function getFaultPredictions(limit = 20): Promise<ServiceResult<FaultPrediction[]>> {
  if (USE_MOCK_DATA) {
    await mockDelay();
    return result(mockFaultPredictions().slice(0, limit));
  }
  const res = await tablesDB.listRows({
    databaseId: appwriteConfig.databaseId,
    tableId: appwriteConfig.tables.faultPredictions,
    queries: [Query.orderDesc("timestamp"), Query.limit(limit)],
  });
  return result(res.rows.map((r) => toFault(asRaw(r))));
}

export async function getLatestFaultPrediction(): Promise<ServiceResult<FaultPrediction | null>> {
  const { data, source } = await getFaultPredictions(1);
  return result(data[0] ?? null, source);
}

/** Evaluation metrics are not stored in Appwrite yet; placeholders until training is done. */
export async function getFaultModelMetrics(): Promise<ServiceResult<FaultModelMetrics[]>> {
  await mockDelay(150);
  return result(mockFaultMetrics, "mock");
}
