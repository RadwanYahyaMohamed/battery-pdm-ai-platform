/**
 * Public runtime configuration. Only NEXT_PUBLIC_* values belong here.
 * A server-only APPWRITE_API_KEY (if ever needed) must never be imported in this file.
 */
export const appwriteConfig = {
  endpoint: process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT ?? "",
  projectId: process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID ?? "",
  projectName: process.env.NEXT_PUBLIC_APPWRITE_PROJECT_NAME ?? "",
  /** Proposed IDs; see docs/appwrite-schema.md. Created manually in the console. */
  databaseId: "battery_pdm",
  tables: {
    sensorReadings: "sensor_readings",
    faultPredictions: "fault_predictions",
    rulEstimates: "rul_estimates",
    calibrationRecords: "calibration_records",
    devices: "devices",
  },
} as const;

/** When true every service returns clearly-labelled demo data. */
export const USE_MOCK_DATA = process.env.NEXT_PUBLIC_USE_MOCK_DATA !== "false";

export const DEFAULT_DEVICE_ID = "rpi5-rig-01";

/** Research-question target: the fault classifier must reach at least 80 % accuracy. */
export const ACCURACY_REQUIREMENT = 0.8;

/** Research-question target: each model returns a result within 2 s of a complete data window. */
export const RESPONSE_TIME_TARGET_S = 2;
