/** Where a piece of data came from. Drives the automatic "Demo data" badge. */
export type DataSource = "mock" | "appwrite";

/** Every service call returns its data together with its source. */
export interface ServiceResult<T> {
  data: T;
  source: DataSource;
}

/** ISO-8601 timestamp string (UTC). */
export type IsoTimestamp = string;

/** Machine-learning models compared in both tracks. */
export type ModelName = "RF" | "SVM" | "ANN";

export const MODEL_LABELS: Record<ModelName, string> = {
  RF: "Random Forest",
  SVM: "Support Vector Machine",
  ANN: "Artificial Neural Network",
};

export type Unsubscribe = () => void;
