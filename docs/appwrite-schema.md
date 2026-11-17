# Appwrite schema

> **Created on 2026-11-16** through the Appwrite MCP server, exactly as described below.
> The IDs match `src/lib/config.ts` and the column mappers in `src/lib/services/*`.

- **Project:** My first project (`6ad3b32900096a76a144`)
- **Endpoint:** `https://fra.cloud.appwrite.io/v1`
- **Database ID:** `battery_pdm`

Appwrite 1.8+ calls collections **tables** and documents **rows** (the `TablesDB` API). The web SDK
in this project uses `TablesDB`. The structure below is the same either way.

**Design rules**

- Fault diagnosis and RUL estimation are stored in **separate tables** and are never mixed.
- Every value from the rig carries a `device_id` and an ISO-8601 `timestamp` (UTC).
- Column names are `snake_case`. The services in `src/lib/services/*` map them to camelCase types in `src/types/*`.
- Metric values that do not exist yet are left **null**. The UI shows "—" and never invents numbers.

---

## `sensor_readings`

One row per acquisition from the test rig. Written by the Raspberry Pi 5.

| Column | Type | Required | Notes |
| --- | --- | --- | --- |
| `timestamp` | datetime | yes | Acquisition time (UTC) |
| `voltage_v` | float | yes | INA219 bus voltage, V (expected 2.5–4.25) |
| `current_a` | float | yes | INA219 current, A (positive = discharge) |
| `cell_temp_c` | float | yes | DS18B20 cell surface temperature, °C |
| `ambient_temp_c` | float | yes | DHT11 ambient temperature, °C (humidity not stored) |
| `device_id` | string(64) | yes | e.g. `rpi5-rig-01` |

Indexes: `idx_timestamp` (key: `timestamp` desc), `idx_device_timestamp` (key: `device_id` asc + `timestamp` desc).
Realtime: the dashboard subscribes to row **create** events on this table.

## `fault_predictions`

Track 1 output. One row per classification run on the edge.

| Column | Type | Required | Notes |
| --- | --- | --- | --- |
| `timestamp` | datetime | yes | |
| `predicted_class` | string(64) | yes | Free string so the class list can change without a schema change. Current candidate classes (not finalized): `normal`, `overdischarge`, `internal_short`, `voltage_sensor_fault`, `current_sensor_fault`, `temperature_sensor_fault`. Unknown classes render with a generic label |
| `confidence` | float (min 0, max 1) | no | Null if the model does not report it |
| `model_name` | enum | yes | `RF`, `SVM`, `ANN` |
| `device_id` | string(64) | yes | |

Indexes: `idx_timestamp` (key: `timestamp` desc), `idx_device_timestamp` (key: `device_id` asc + `timestamp` desc).

## `rul_estimates`

Track 2 output. One row per RUL estimation.

| Column | Type | Required | Notes |
| --- | --- | --- | --- |
| `timestamp` | datetime | yes | |
| `rul_cycles` | integer (min 0) | no | Estimated remaining cycles |
| `capacity_ah` | float | no | Measured capacity at estimation time, Ah |
| `model_name` | enum | yes | `RF`, `SVM`, `ANN` |
| `device_id` | string(64) | yes | |

Indexes: `idx_timestamp` (key: `timestamp` desc), `idx_device_timestamp` (key: `device_id` asc + `timestamp` desc).

## `calibration_records`

Evidence for the sensor-calibration requirement.

| Column | Type | Required | Notes |
| --- | --- | --- | --- |
| `sensor` | enum | yes | `INA219`, `DS18B20`, `DHT11` |
| `quantity` | enum | yes | `voltage`, `current`, `temperature` |
| `reference_value` | float | yes | Value from the reference instrument |
| `measured_value` | float | yes | Raw sensor value |
| `error` | float | yes | `measured_value − reference_value` |
| `correction_factor` | float | no | Gain (or the result of the fitted correction) |
| `date` | datetime | yes | |

## `devices`

| Column | Type | Required | Notes |
| --- | --- | --- | --- |
| `device_id` | string(64) | yes | Unique index `uq_device_id` |
| `name` | string(128) | yes | e.g. "Raspberry Pi 5 · 18650 test rig" |
| `status` | enum | no | `online`, `offline`. The dashboard also derives status from `last_seen` (offline after 30 s) |
| `last_seen` | datetime | no | Updated by the Pi on every upload |

---

## Permissions (as created)

- Every table: `read("any")` only, row security **off**. The dashboard (browser) can read but cannot
  create, update or delete rows. An anonymous write was tested and rejected with 401.
- **Raspberry Pi 5 (writer), later:** create a server **API key** with only `rows.write` (and
  `rows.read`) scope, keep it on the Pi only. Never put it in the web app, a `NEXT_PUBLIC_*` variable
  or the repository. No API key exists yet.
- If login is added later, `read("any")` can be narrowed to `read("users")`.

## Web platforms (CORS), as created

| Platform ID | Hostname | Purpose |
| --- | --- | --- |
| `bpdm-localhost-6ad3b329` | `localhost` | Local development |
| `bpdm-site-6ad3b329` | `battery-pdm-dashboard.appwrite.network` | Deployed site (Appwrite Sites) |

Add any future custom domain here as well, otherwise browser requests are blocked by CORS.

## Site (Appwrite Sites)

- Site ID `battery-pdm-dashboard`, framework Next.js (SSR), Node 22, connected to
  `RadwanYahyaMohamed/battery-pdm-ai-platform` (branch `main`, auto-deploy on push).
- Domain: `battery-pdm-dashboard.appwrite.network` (follows the active deployment).
- Variables: see README → Deployment.

## Switching the web app to live data

1. Make sure real rows exist in the tables above (written by the Raspberry Pi uploader).
2. Locally: set `NEXT_PUBLIC_USE_MOCK_DATA=false` in `.env.local` and restart `npm run dev`.
   Deployed site: change the same site variable and redeploy (see README → Deployment).
3. The "Demo data" badges disappear automatically for cards fed by Appwrite.

Verified on 2026-11-16: with `NEXT_PUBLIC_USE_MOCK_DATA=false` the dashboard read a test row, a
second row appeared through Realtime without reloading, and the Settings ping succeeded. The test
rows were deleted afterwards; all tables are empty.

Model-evaluation metrics and the capacity-fade curve are still served from `src/mock` until an
evaluation table or file export is added. Their cards keep the "Demo data" badge until then.
