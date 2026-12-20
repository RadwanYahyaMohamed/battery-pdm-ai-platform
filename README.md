# Battery PdM — Industrial Battery Predictive Maintenance & Edge AI Platform

Web engineering platform and telemetry dashboard for industrial lithium-ion battery diagnostics and Remaining Useful Life (RUL) prognostics on Raspberry Pi 5, backed by **Appwrite TablesDB & Realtime**.

- **Live deployment:** https://battery-pdm-dashboard.appwrite.network
- **Hardware node:** Raspberry Pi 5 (4 GB) monitoring a single 18650 cell (target: Samsung INR18650-25R; EVE ICR18650/26V mounted), `INA219` (I²C `0x40`, `0.1 Ω` R100 shunt), `DS18B20` (1-Wire `GPIO4`), `DHT11` (`GPIO17`, ambient temp only), TP4056 1.0 A CC-CV charger, resistive loads (`~1.8 Ω` / `10 Ω`), 4 A fuse, and Relay + `IRFZ44N` MOSFET hardware interlock.
- **Strictly isolated ML tracks:**
  1. **Track 1 (Fault Diagnosis):** Stage-0 limit rules + 1-RC electrical & lumped thermal physics residuals + CUSUM detector + RF/SVM/ANN isolation (v1 → v4 across 24,988 held-out twins; per-cell CUSUM calibration pending ≥ 14 clean rig cycles).
  2. **Track 2 (SOH & RUL Prognostics):** Relative voltage-timing SOH (`0.50 pp` unseen-cell NASA LOBO error), deployed `TREND-W` (`W = 10 EFC`) own-trend forecaster with refusal codes (`HISTORY`, `TREND`, `TEMP`, `RANGE`), and matched 28-cell Samsung INR18650-25R LOCO proof (`ANN 23.1 EFC` vs `90.3 EFC` baseline, Wilcoxon `p = 3.8×10⁻⁶`).

## Verified Engineering Status (November 2026)

- **INA219 Lab Calibration:** Verified (`22 Nov 2026`, `n = 235` samples across 5 plateaus on a `47 Ω / 5 W` load). Voltage `R² = 0.99995` (MAE `266.6 → 28.6 mV`), Current `R² = 0.99958` (MAE `1.42 mA`), Ohm's law audit `R_eff = 49.04 ± 0.32 Ω` (`CV = 0.64%`).
- **MATLAB-to-NumPy Edge Parity:** Verified (`≤ 1.14 × 10⁻¹²`).
- **In Progress / Pending:** `DS18B20` ice-bath & water-bath calibration (`GPIO4`, ROM `28-3ce10457ba3b`), `DHT11` dry-air offset calibration (`GPIO17`), Samsung 25R rig cycling (`≥ 14` clean runs), on-cell CUSUM threshold calibration, and Raspberry Pi 5 hardware latency/memory benchmarks.

## Routes

| Route              | Purpose                                                                                                                                                                                                 |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/`                | Engineering landing page: compact hero + verified KPIs, interactive animated 4-stage workflow diagram, 3-tab benchmark showcase, industrial applications gallery, collapsible technical references      |
| `/dashboard`       | Operating mode switcher: **Offline Dataset Replay (Verified)** (`NASA B0005` & `Samsung INR18650-25R`) and **Live Edge Station (Pi 5)** Appwrite ingestion standby                                      |
| `/calibration`     | Verified INA219 calibration curves, before/after residual charts, 5-plateau summary table, OLS correction equations, Ohm's law audit, and pending DS18B20 / DHT11 slots (`src/data/calibrationData.ts`) |
| `/fault-diagnosis` | Track 1 v1 → v4 progression, Stage-0 deterministic safety rules, E-CUI offline case study, live Appwrite fault log                                                                                      |
| `/rul`             | Track 2 deployed TREND-W architecture, matched 25R proof, operator risk levels, refusal codes, capacity-fade replay                                                                                     |
| `/models`          | Full offline RUL, SOH transfer, Fault v1 → v4, and MATLAB-to-NumPy parity benchmark tables                                                                                                              |
| `/datasets`        | Dataset catalog (Samsung 25R Jeong 2025, NASA PCoE, multi-lab LODO pool, Fault cohorts + E-CUI, INA219 lab log) & pre-registered protocol                                                               |
| `/business-model`  | Industrial commercialization roadmap (Stage S1 → S2 → S3)                                                                                                                                               |
| `/settings`        | Live Appwrite connection ping, light/dark theme toggle, hardware station spec, verified local photography credits                                                                                       |

## Tech Stack

- **Next.js 16** (App Router, Turbopack, Cache Components) + **TypeScript (strict)**
- **Tailwind CSS v4** + semantic design tokens in `src/styles/tokens.css`
- **Motion (`motion/react`)** + **Recharts** + **lucide-react** + **shadcn/ui (Radix)**
- **Appwrite Web SDK (`TablesDB` + `Realtime`)**

## Local Development

Requirements: Node.js 20+ and npm.

```bash
npm install
cp .env.example .env.local
npm run dev          # http://localhost:3000
npm run check        # tsc --noEmit && eslint && prettier --check .
npm run build        # production build
```

### Environment Variables

| Variable                            | Purpose                                                                                           |
| ----------------------------------- | ------------------------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_APPWRITE_ENDPOINT`     | Appwrite Cloud API endpoint (`https://fra.cloud.appwrite.io/v1`)                                  |
| `NEXT_PUBLIC_APPWRITE_PROJECT_ID`   | Appwrite project identifier (public client ID)                                                    |
| `NEXT_PUBLIC_APPWRITE_PROJECT_NAME` | Appwrite project display name                                                                     |
| `NEXT_PUBLIC_USE_MOCK_DATA`         | `true` = standby ingestion (Offline Replay default); `false` = live Appwrite ingestion & Realtime |

Never commit `.env.local` or server API keys (`APPWRITE_API_KEY`). Write-scoped API keys stay exclusively on the Raspberry Pi 5 uploader.

Server-only variables for the **Ask the Project** assistant (`/assistant`, route `/api/assistant`):

| Variable                      | Purpose                                                                    |
| ----------------------------- | -------------------------------------------------------------------------- |
| `GEMINI_API_KEY`              | Google Gemini API key. **Required**; never prefix with `NEXT_PUBLIC_`.     |
| `GEMINI_MODEL`                | Optional. Default `gemini-flash-lite-latest`.                              |
| `GEMINI_FALLBACK_MODEL`       | Optional. Used when the main model is busy. Default `gemini-flash-latest`. |
| `ASSISTANT_PER_IP_PER_MINUTE` | Optional rate limit per visitor (default 6).                               |
| `ASSISTANT_PER_IP_PER_DAY`    | Optional rate limit per visitor (default 100).                             |
| `ASSISTANT_ALL_PER_MINUTE`    | Optional limit for all visitors together (default 12).                     |
| `ASSISTANT_ALL_PER_DAY`       | Optional limit for all visitors together (default 500).                    |

The assistant answers only from `src/data/assistant/kb.json`, built from the paper, the website pages, the final reports and result files. After those change, rebuild it with the dev server running:

```bash
node scripts/build_assistant_kb.mjs --bpm D:/BatteryPM --site http://localhost:3000
```

## Deployment (Appwrite Sites)

Hosted on **Appwrite Sites** (`battery-pdm-dashboard`), connected to `main` on GitHub (`RadwanYahyaMohamed/battery-pdm-ai-platform`). Pushing to `main` triggers automatic Next.js SSR builds (Node 22, `npm install`, `npm run build`, output `./.next`).

Before deploying the assistant, add `GEMINI_API_KEY` in Appwrite Console → Sites → `battery-pdm-dashboard` → Settings → Environment variables, then redeploy. Without it `/api/assistant` answers 502 and the page shows an error.
