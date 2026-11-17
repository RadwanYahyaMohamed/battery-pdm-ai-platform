# Battery PdM: Edge AI platform

Website and dashboard for our **ISEF 2026** research project **EBED-10** (category: Embedded Systems)

**"A Predictive Maintenance System for Industrial Batteries Using Edge AI for Fault Diagnosis and
Remaining Useful Life Estimation"**

A single-cell 18650 Li-ion test rig (INA219 for voltage and current, DS18B20 for cell surface
temperature, DHT11 for ambient temperature) is read by a **Raspberry Pi 5**. The Pi runs two
separate ML tracks at the edge and uploads readings and predictions to **Appwrite**. This platform
visualises them:

1. **Fault diagnosis**: classification. Taxonomy review and public-dataset screening are completed;
   6 candidate classes are under evaluation; the classifier is **not trained yet**.
2. **Remaining Useful Life (RUL)**: regression, trained and tested **offline** on NASA PCoE aging data
   with leave-one-battery-out validation. A Random Forest reduced MAE from 12.6 to 8.7 cycles versus a
   trend baseline (3 cells, EOL 1.4 Ah).

Team: Radwan Yahia Mohamed and Amr Mousa. Academic supervision: Assiut University.
The two models are kept separate in the data, types, services, routes and UI.

**Source of truth:** the ISEF poster `docs/source/isef-poster-EBED-10.pdf` and the Business Model
Canvas `docs/source/isef-bmc.pdf`. The website must never contradict the poster.

> **Real vs. demo data.** Real content lives in typed files in `src/data/` and is labelled by status:
> **Completed** (sensor calibration), **Offline result · NASA PCoE data** (RUL and health),
> **In progress**, **Planned** and **Pending** (fault model, edge tests). Simulated data lives only in
> `src/mock/` and every card fed by it shows a **"Demo data"** badge (live sensor stream, demo
> predictions, illustrative capacity curve). Nothing is invented.

---

## Pages

| Route              | Page                                                                                                                                                                    |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/`                | Landing: abstract, research problem and question, background, methods, hardware, materials, applications, SDGs, status, future directions, conclusion, team, references |
| `/dashboard`       | Live monitoring: KPI row, live spline charts, device status                                                                                                             |
| `/fault-diagnosis` | Track 1: pipeline status, 6 candidate classes, safety note, demo prediction card                                                                                        |
| `/rul`             | Track 2: EOL thresholds (1.4 / 1.6 Ah), RUL as a range, demo gauge and capacity curve                                                                                   |
| `/models`          | Offline RUL results (NASA data), health & transfer, planned fault evaluation, edge tests                                                                                |
| `/datasets`        | Datasets & evaluation: datasets with status, evaluation protocol and metrics                                                                                            |
| `/calibration`     | Completed sensor calibration: per-sensor cards, before/after charts, results table                                                                                      |
| `/business-model`  | Business Model Canvas: S1→S2→S3 stages, the nine blocks, customer segments                                                                                              |
| `/settings`        | Theme, Appwrite connection ping, device info, project info, image credits                                                                                               |

Every platform route has a `loading.tsx` skeleton. There is also a styled 404 page.

## Tech stack (and why)

| Tool                                                                    | Why                                                                                                 |
| ----------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| **Next.js 16** (App Router, Cache Components) + **TypeScript (strict)** | File-based routing, server components for static parts, typed end to end                            |
| **Tailwind CSS v4**                                                     | Design tokens via `@theme`, so the whole theme lives in one CSS file                                |
| **shadcn/ui** (Radix)                                                   | Accessible primitives (menus, sheet, tooltip, switch), restyled to the design system                |
| **Recharts**                                                            | Composable SVG charts, heavily customised (spline + gradient, pill tooltip, dashed reference lines) |
| **Motion**                                                              | Subtle, performant animations. Honours `prefers-reduced-motion`                                     |
| **lucide-react**                                                        | Thin outlined icons (stroke 1.5)                                                                    |
| **next/image**                                                          | Optimised, responsive, lazy-loaded images                                                           |
| **Appwrite Web SDK**                                                    | Auth, TablesDB (database), Realtime and Storage in one cloud backend                                |
| **ESLint + Prettier**                                                   | Consistent, lint-clean code (`prettier-plugin-tailwindcss` sorts classes)                           |

## Design system

The three reference screenshots live in `design-references/`. Only their **style** was used:

- **Reference A** (`ref-a-analytics.png`): data viz. Spline charts with gradient fill, pill tooltip, dashed reference line, KPI row with dividers, progress bars, tinted-header tables, tablet icon rail.
- **Reference B** (`ref-b-flux.png`): layout. Dark charcoal sidebar with a white active pill, lime badges and a lime promo card, light rounded content shell, huge bold titles, one dark feature card per page, hatched bar charts, dot matrix.
- **Reference C** (`ref-c-mobile.png`): mobile and hero metrics. Floating circular bottom nav, huge thin numbers, dark score orb with dotted rings and floating chips, orange semicircle gauge, pill list items.

**Tokens**: everything is in **`src/styles/tokens.css`** (colors, radii, spacing, shadows, type scale, motion), for light and dark.

| Token                                      | Light                             | Dark                  |
| ------------------------------------------ | --------------------------------- | --------------------- |
| `--bg`                                     | `#E7E7E4`                         | `#111111`             |
| `--surface`                                | `#FFFFFF`                         | `#1C1C1C`             |
| `--ink` (sidebar / feature cards)          | `#1E1E1E` / `#232323`             | `#0A0A0A` / `#262628` |
| `--lime` (highlight only, dark text on it) | `#D9F26B`                         | same                  |
| `--lavender`                               | `#B8B0F5`                         | same                  |
| `--indigo`                                 | `#3B3BD4`                         | `#7C7CF0`             |
| `--ok` / `--warn` / `--fault`              | `#22A45D` / `#F2600C` / `#E5484D` | lightened             |

Status colors also have AA-safe `-text` variants for small text. Typeface: **Plus Jakarta Sans**
(next/font). Live numbers use `tabular-nums`. Cards are 26px radius, the shell is 32px, controls are pills.

**Responsive:** ≥1280px dark sidebar · 768–1279px collapsible icon rail · <768px floating bottom
nav plus a "More" sheet. Checked at 360, 390, 768, 1024, 1280, 1440 and 1920 px with no horizontal scroll.

## Getting started

Requirements: Node.js 20+ and npm.

```bash
git clone https://github.com/RadwanYahyaMohamed/battery-pdm-ai-platform.git
cd battery-pdm-ai-platform
npm install
cp .env.example .env.local   # then edit if needed
npm run dev                  # http://localhost:3000
```

Other scripts:

```bash
npm run build        # production build
npm run start        # serve the production build
npm run lint         # ESLint
npm run typecheck    # tsc --noEmit
npm run format       # Prettier (write)
npm run check        # typecheck + lint + format check
```

### Environment variables

| Variable                            | Example                            | Purpose                                                                         |
| ----------------------------------- | ---------------------------------- | ------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_APPWRITE_ENDPOINT`     | `https://fra.cloud.appwrite.io/v1` | Appwrite API endpoint                                                           |
| `NEXT_PUBLIC_APPWRITE_PROJECT_ID`   | `6ad3b32900096a76a144`             | Appwrite project                                                                |
| `NEXT_PUBLIC_APPWRITE_PROJECT_NAME` | `"My first project"`               | Display only                                                                    |
| `NEXT_PUBLIC_USE_MOCK_DATA`         | `true`                             | `true` = clearly-labelled demo data, `false` = read from Appwrite               |
| `APPWRITE_API_KEY`                  | (unset)                            | **Future, server-only.** Put it only in `.env.local`. Never commit or expose it |

`.env.local` is git-ignored. Only `.env.example` (public values) is committed.

### Appwrite setup

Already done in project **My first project** (`6ad3b32900096a76a144`):

- Database `battery_pdm` with five tables, created exactly as in [`docs/appwrite-schema.md`](docs/appwrite-schema.md).
  All tables are public **read-only** (`read("any")`). The browser cannot create, update or delete.
- Web platforms (CORS): `localhost` and the deployed site domain.

The **Settings** page pings Appwrite and shows whether the app can reach it.

## Deployment

**Live site:** https://battery-pdm-dashboard.appwrite.network (demo data)

The site is hosted on **Appwrite Sites** (site ID `battery-pdm-dashboard`, project **My first project**),
connected to this GitHub repository.

### How auto-deploy works

- Every push to **`main`** builds a new deployment and activates it automatically. Nothing else to do.
- To push without deploying, put `[skip appwrite]` in the commit message.
- Build settings: framework **Next.js** (SSR), runtime **Node 22**, install `npm install`,
  build `npm run build`, output `./.next`.
- Build logs: Appwrite Console → **Sites** → _Battery PdM dashboard_ → **Deployments** → click a deployment.

### Site environment variables

Set in Appwrite Console → **Sites** → _Battery PdM dashboard_ → **Settings** → **Environment variables**:

| Variable                            | Value                                          |
| ----------------------------------- | ---------------------------------------------- |
| `NEXT_PUBLIC_APPWRITE_ENDPOINT`     | `https://fra.cloud.appwrite.io/v1`             |
| `NEXT_PUBLIC_APPWRITE_PROJECT_ID`   | `6ad3b32900096a76a144`                         |
| `NEXT_PUBLIC_APPWRITE_PROJECT_NAME` | `My first project`                             |
| `NEXT_PUBLIC_USE_MOCK_DATA`         | `true` (the deployed site shows the demo data) |

`NEXT_PUBLIC_*` values are baked in **at build time**. After changing one, you must **redeploy**
(Deployments → ⋯ on the active deployment → **Redeploy**, or push a commit to `main`).
Never add secrets as `NEXT_PUBLIC_*` variables.

### Rolling back

Appwrite Console → **Sites** → _Battery PdM dashboard_ → **Overview** → **Instant rollback** →
choose an earlier _ready_ deployment → **Rollback**. This switches what visitors see instantly,
without rebuilding or deleting anything.

### Switching from demo data to real data (later)

1. Make sure real rows exist: the Raspberry Pi uploader writes to `sensor_readings`
   (and `fault_predictions`, `rul_estimates`, `devices`, `calibration_records`). Check them in
   Appwrite Console → **Databases** → `battery_pdm` → each table → **Rows**.
2. In the site's **Environment variables**, change `NEXT_PUBLIC_USE_MOCK_DATA` to `false`.
3. **Redeploy** the active deployment (or push to `main`). The variable is only read at build time.
4. Open the live site: the top bar shows **Live · Appwrite**, the "Demo data" badges disappear on
   cards fed by Appwrite, and new readings appear on the dashboard without reloading (Realtime).
5. To test locally first, set the same variable in `.env.local` and restart `npm run dev`.

To go back to demo data, set the variable to `true` and redeploy (or use **Instant rollback**).
Model-evaluation metrics and the capacity-fade curve keep their demo badge until real results
are added to the code.

## Folder structure

```
src/
  app/
    (platform)/            route group with the app shell
      dashboard/ fault-diagnosis/ rul/ models/ datasets/ calibration/ business-model/ settings/
        page.tsx, loading.tsx
    page.tsx               landing
    not-found.tsx, loading.tsx, layout.tsx, globals.css
  components/
    ui/                    shadcn/ui (restyled through tokens)
    layout/                Sidebar, Rail, BottomNav, Topbar, PageHeader, PlatformShell, Brand, ThemeToggle
    dashboard/             Panel, KpiRow, StatusDot, DemoBadge, ScoreOrb, DataTable, PillTabs, LiveDashboard …
    charts/                SplineChart, HatchedBarChart, SemiGauge, DotMatrix, ProgressList
    landing/               Hero, Abstract, Research*, Methods, Hardware, Materials, Applications, Outlook, Team, References …
    business/              Business Model Canvas view
    fault/ rul/ models/ datasets/ calibration/ settings/   page views (fault and RUL kept separate)
  hooks/                   useService, useLiveReadings, useNow
  lib/
    appwrite.ts            the single Appwrite client (Client, Account, TablesDB, Storage, Realtime)
    services/              typed data layer: readings, faults, rul, calibration, devices, health
    config.ts nav.ts format.ts images.ts utils.ts
  data/                    REAL content (typed): project.ts (poster text, materials, references),
                           rul-results.ts, fault-plan.ts, calibration.ts, business-model.ts
  mock/                    ALL demo data + the mock stream (delete in one step later)
  styles/tokens.css        the whole theme
  types/                   SensorReading, FaultPrediction, RulEstimate, CalibrationRecord, Device …
public/images/{hero,sections,business,illustrations,placeholders}/
design-references/
docs/                      appwrite-schema.md, image-credits.md, source/ (ISEF poster + BMC PDFs)
```

**Data flow rule:** pages and components never import `appwrite` directly. They call
`src/lib/services`, which return `{ data, source }`. `source === "mock"` makes the Demo badge
appear automatically.

## Images

All photos are free-license (CC0, Public Domain Mark, CC BY 2.0, Unsplash License). Each license was verified on its
source page. See [`docs/image-credits.md`](docs/image-credits.md). The credits are also shown on
the Settings/About page. Placeholders mark where the real test-rig photos and team photos go.

## Roadmap

- [x] Create the Appwrite database and tables (done 2026-11-16)
- [ ] Switch `NEXT_PUBLIC_USE_MOCK_DATA` to `false` once real measurements exist
- [ ] Raspberry Pi 5 uploader (Python) writing `sensor_readings`, `fault_predictions`, `rul_estimates`
- [x] Offline RUL and health results from the poster (done 2026-11-17)
- [x] Sensor calibration results from the poster (done 2026-11-17); per-point readings still to add in `src/data/calibration.ts`
- [ ] Fault classifier metrics (accuracy, macro-F1, balanced accuracy, confusion matrix) once trained
- [ ] Real capacity-fade data from the rig (EOL thresholds are set: 1.4 Ah and 1.6 Ah)
- [ ] Edge tests on the Pi 5: latency, throughput, memory (target: result within 2 s)
- [ ] Real team and test-rig photos; supervisor name (`PROJECT.supervision.supervisor` in `src/data/project.ts`)
- [ ] Authentication for admin actions (Appwrite Account)
- [ ] Alerts / notifications on fault predictions
- [ ] Data export (CSV) for the ISEF evidence pack
- [x] Production deployment on Appwrite Sites, domain registered as a web platform (done 2026-11-16)
