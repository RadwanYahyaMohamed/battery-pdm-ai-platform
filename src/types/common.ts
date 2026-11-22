/** Where a piece of data came from. */
export type DataSource = "mock" | "appwrite" | "replay";

/** Every service call returns its data together with its source. */
export interface ServiceResult<T> {
  data: T;
  source: DataSource;
}

/** ISO-8601 timestamp string (UTC). */
export type IsoTimestamp = string;

/** Machine-learning and physics-baseline models used across Track 1 and Track 2. */
export type ModelName = "RF" | "SVM" | "SVR" | "ANN" | "Ensemble" | "TREND-W" | "Baseline";

export const MODEL_LABELS: Record<ModelName, string> = {
  RF: "Random Forest",
  SVM: "Support Vector Machine",
  SVR: "Support Vector Regression",
  ANN: "Artificial Neural Network",
  Ensemble: "RF + SVR + ANN Ensemble",
  "TREND-W": "TREND-W (W = 10 EFC)",
  Baseline: "Linear Baseline",
};

export type Unsubscribe = () => void;
