# Proposed Appwrite schema

> **Proposal only.** Nothing has been created in the Appwrite console. Review it, then create the
> database and tables manually (or ask for a setup script). The web app already expects these IDs:
> see `src/lib/config.ts`.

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

Indexes: `timestamp` (desc), `device_id` + `timestamp`.
Realtime: the dashboard subscribes to row **create** events on this table.

## `fault_predictions`

Track 1 output. One row per classification run on the edge.

| Column | Type | Required | Notes |
| --- | --- | --- | --- |
| `timestamp` | datetime | yes | |
| `predicted_class` | enum | yes | `normal`, `overheating`, `overcharge`, `over_discharge`, `internal_short`, `sensor_fault` |
| `confidence` | float | no | 0–1. Null if the model does not report it |
| `model_name` | enum | yes | `RF`, `SVM`, `ANN` |
| `device_id` | string(64) | yes | |

Indexes: `timestamp` (desc), `device_id` + `timestamp`.

## `rul_estimates`

Track 2 output. One row per RUL estimation.

| Column | Type | Required | Notes |
| --- | --- | --- | --- |
| `timestamp` | datetime | yes | |
| `rul_cycles` | integer | no | Estimated remaining cycles |
| `capacity_ah` | float | no | Measured capacity at estimation time, Ah |
| `model_name` | enum | yes | `RF`, `SVM`, `ANN` |
| `device_id` | string(64) | yes | |

Indexes: `timestamp` (desc), `device_id` + `timestamp`.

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
| `device_id` | string(64) | yes | Unique index |
| `name` | string(128) | yes | e.g. "Raspberry Pi 5 · 18650 test rig" |
| `status` | enum | no | `online`, `offline`. The dashboard also derives status from `last_seen` (offline after 30 s) |
| `last_seen` | datetime | no | Updated by the Pi on every upload |

---

## Permissions (suggested)

- **Raspberry Pi 5 (writer):** use a server **API key** with `rows.write` scope, kept on the Pi only.
  Never put it in the web app or commit it. If the web app ever needs a server key, it goes only in
  `.env.local` as `APPWRITE_API_KEY` and is used only in server code.
- **Dashboard (reader):** grant `read` on the tables to `any` (public read-only demo) or to
  `users` if login is added later. No create/update/delete permission for the browser.

## Web platform (CORS)

In the Appwrite console, open **Overview → Platforms → Add platform → Web** and add:

- `localhost` (development)
- the production domain once the site is deployed (e.g. `your-app.vercel.app`)

Without this, browser requests are blocked by CORS.

## Switching the web app to live data

1. Create the database and tables above.
2. Set `NEXT_PUBLIC_USE_MOCK_DATA=false` in `.env.local`.
3. Restart `npm run dev`. The "Demo data" badges disappear automatically for live sources.

Model-evaluation metrics and the capacity-fade curve are still served from `src/mock` until an
evaluation table or file export is added. Their cards keep the "Demo data" badge until then.
