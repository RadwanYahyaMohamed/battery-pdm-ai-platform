/**
 * Public runtime configuration. Only NEXT_PUBLIC_* values belong here.
 * Any server-only APPWRITE_API_KEY must stay strictly on the edge uploader or server runtime.
 */
export const appwriteConfig = {
  endpoint: process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT || "https://fra.cloud.appwrite.io/v1",
  projectId: process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID || "6ad3b32900096a76a144",
  projectName: process.env.NEXT_PUBLIC_APPWRITE_PROJECT_NAME ?? "",
  /** Matches live Appwrite TablesDB schema in docs/appwrite-schema.md. */
  databaseId: "battery_pdm",
  tables: {
    sensorReadings: "sensor_readings",
    faultPredictions: "fault_predictions",
    rulEstimates: "rul_estimates",
    edgeRulRecords: "edge_rul_records",
    calibrationRecords: "calibration_records",
    devices: "devices",
  },
} as const;

/** When true, live Appwrite table queries stay in standby while Offline Replay remains active. */
export const USE_MOCK_DATA = process.env.NEXT_PUBLIC_USE_MOCK_DATA !== "false";

export const DEFAULT_DEVICE_ID = "rpi5-rig-01";

/** Target classification accuracy for Track 1 fault diagnosis. */
export const ACCURACY_REQUIREMENT = 0.8;

/** Target on-device response latency per complete data window on Raspberry Pi 5. */
export const RESPONSE_TIME_TARGET_S = 2;
