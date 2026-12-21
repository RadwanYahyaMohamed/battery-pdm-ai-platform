# Appwrite Schema

> Provisioned in Appwrite TablesDB (`battery_pdm`) and matched 1:1 with `src/lib/config.ts` and `src/lib/services/*`.

- **Project:** Predictive maintenance (`6b1d72e10026240114ab`)
- **Endpoint:** `https://fra.cloud.appwrite.io/v1`
- **Database ID:** `battery_pdm`

**Architecture rules**

- Track 1 (`fault_predictions`) and Track 2 (`rul_estimates`) persist in **separate tables** and are never mixed.
- Every row carries `device_id` and a UTC ISO-8601 `timestamp`.
- Column names are `snake_case`; `src/lib/services/*` maps them to camelCase types in `src/types/*`.
- Unmeasured metrics remain `null` (rendered as `—`).

---

## `sensor_readings`

| Column | Type | Required | Notes |
| --- | --- | --- | --- |
| `timestamp` | datetime | yes | Acquisition time (UTC) |
| `voltage_v` | float | yes | Calibrated INA219 bus voltage, V |
| `current_a` | float | yes | Calibrated INA219 current, A (positive = discharge) |
| `cell_temp_c` | float | yes | DS18B20 cell surface temperature, °C |
| `ambient_temp_c` | float | yes | DHT11 ambient temperature, °C (humidity unused) |
| `device_id` | string(64) | yes | e.g. `rpi5-rig-01` |

Indexes: `idx_timestamp` (`timestamp` desc), `idx_device_timestamp` (`device_id` asc + `timestamp` desc).
Realtime: `/dashboard` and the top-bar pill subscribe to `.create` row events (`src/hooks/use-station-status.ts`), with a 5 s polling fallback if Realtime fails.
Live / Offline: **Live** only while the newest row's Pi `timestamp` is ≤ 15 s old (3 × the Pi's 5 s send interval); otherwise **Offline**. Every reading is appended (one row per reading, never overwritten), so `/dashboard` → *Pi records* lists and exports the full history.

## `fault_predictions`

| Column | Type | Required | Notes |
| --- | --- | --- | --- |
| `timestamp` | datetime | yes | |
| `predicted_class` | string(64) | yes | Free string class label (e.g. `normal`, `overdischarge`, `voltage_sensor_fault`, `current_sensor_fault`, `temperature_sensor_fault`) |
| `confidence` | float (0..1) | no | Nullable |
| `model_name` | enum | yes | `RF`, `SVM`, `ANN` |
| `device_id` | string(64) | yes | |

## `rul_estimates`

| Column | Type | Required | Notes |
| --- | --- | --- | --- |
| `timestamp` | datetime | yes | |
| `rul_cycles` | integer (min 0) | no | Estimated remaining EFC / cycles |
| `capacity_ah` | float | no | Measured discharge capacity, Ah |
| `model_name` | enum | yes | `RF`, `SVM`, `ANN` |
| `device_id` | string(64) | yes | |

## `calibration_records`

| Column | Type | Required | Notes |
| --- | --- | --- | --- |
| `sensor` | enum | yes | `INA219`, `DS18B20`, `DHT11` |
| `quantity` | enum | yes | `voltage`, `current`, `temperature` |
| `reference_value` | float | yes | Reference instrument value |
| `measured_value` | float | yes | Raw sensor reading |
| `error` | float | yes | `measured_value − reference_value` |
| `correction_factor` | float | no | Fitted software gain / correction |
| `date` | datetime | yes | |

## `devices`

| Column | Type | Required | Notes |
| --- | --- | --- | --- |
| `device_id` | string(64) | yes | Unique index `uq_device_id` |
| `name` | string(128) | yes | e.g. "Raspberry Pi 5 · Single-Cell 18650 Test Station" |
| `status` | enum | no | `online`, `offline`. Not updated by the Pi; the website does not use it |
| `last_seen` | datetime | no | Not updated by the Pi; the website does not use it |

## Permissions & CORS

- Browser tables: `read("any")` only (read-only). Write-scoped Appwrite API keys belong strictly on the Raspberry Pi 5 uploader.
- Web platforms (CORS): `localhost` (`bpdm-localhost-6ad3b329`) and `battery-pdm-dashboard.appwrite.network` (`bpdm-site-6ad3b329`).
- Switching to live ingestion: once real Raspberry Pi 5 rows exist in `battery_pdm`, set `NEXT_PUBLIC_USE_MOCK_DATA=false` in Appwrite Sites environment variables and redeploy.
