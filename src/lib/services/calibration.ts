import type { CalibrationRecord, ServiceResult } from "@/types";
import { appwriteConfig, tablesDB } from "@/lib/appwrite";
import { USE_MOCK_DATA } from "@/lib/config";
import { mockCalibrationRecords } from "@/mock";
import { asRaw, mockDelay, num, result } from "./_shared";

export async function getCalibrationRecords(): Promise<ServiceResult<CalibrationRecord[]>> {
  if (USE_MOCK_DATA) {
    await mockDelay();
    return result(mockCalibrationRecords);
  }
  const res = await tablesDB.listRows({
    databaseId: appwriteConfig.databaseId,
    tableId: appwriteConfig.tables.calibrationRecords,
  });
  return result(
    res.rows.map((raw) => {
      const r = asRaw(raw);
      return {
        id: String(r.$id),
        sensor: r.sensor as CalibrationRecord["sensor"],
        quantity: r.quantity as CalibrationRecord["quantity"],
        referenceValue: num(r.reference_value),
        measuredValue: num(r.measured_value),
        error: num(r.error),
        correctionFactor: num(r.correction_factor),
        date: r.date ? String(r.date) : null,
      };
    }),
  );
}
