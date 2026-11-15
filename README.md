# Battery PdM: Edge AI platform

Web dashboard for the Grade 12 STEM Capstone project

**"A Predictive Maintenance System for Industrial Batteries Using Edge AI for Fault Diagnosis and
Remaining Useful Life Estimation"**

A single-cell 18650 Li-ion test rig (INA219 for voltage and current, DS18B20 for cell surface
temperature, DHT11 for ambient temperature) is read by a **Raspberry Pi 5**. The Pi runs two
separate ML tracks at the edge and uploads readings and predictions to **Appwrite**. This platform
visualises them:

1. **Fault diagnosis**: classification (normal, overheating, overcharge, over-discharge, internal short, sensor fault)
2. **Remaining Useful Life (RUL)**: regression, primarily trained on the NASA Li-ion Battery Aging Dataset

Random Forest, SVM and ANN are compared on both tracks. The two tracks are kept separate in the
types, services, routes and UI.

> **Demo data:** while `NEXT_PUBLIC_USE_MOCK_DATA=true`, every card fed by simulated data shows a
> **"Demo data"** badge. Metric values (accuracy, RUL, …) are shown as "—" / "TBD" until real
> results exist. Nothing is invented.

---

## Pages

| Route              | Page                                                                            |
| ------------------ | ------------------------------------------------------------------------------- |
| `/`                | Landing: problem, solution, system architecture, features, team                 |
| `/dashboard`       | Live monitoring: KPI row, live spline charts, device status                     |
| `/fault-diagnosis` | Track 1: current fault class, confidence, prediction history                    |
| `/rul`             | Track 2: remaining cycles, semicircle gauge, capacity fade with EOL line        |
| `/models`          | Model evaluation: RF vs SVM vs ANN, the 80% accuracy requirement, response time |
| `/datasets`        | Datasets (with sources) and the ML evaluation rubric                            |
| `/calibration`     | Sensor calibration records and measured vs. reference chart                     |
| `/settings`        | Theme, Appwrite connection ping, device info, project info, image credits       |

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

1. In the Appwrite console, add a **Web platform** for `localhost` (and later the production
   domain). Otherwise the browser blocks requests (CORS).
2. Create the database and tables proposed in [`docs/appwrite-schema.md`](docs/appwrite-schema.md).
3. Set `NEXT_PUBLIC_USE_MOCK_DATA=false` and restart.

The **Settings** page pings Appwrite and shows whether the app can reach it.

## Folder structure

```
src/
  app/
    (platform)/            route group with the app shell
      dashboard/ fault-diagnosis/ rul/ models/ datasets/ calibration/ settings/
        page.tsx, loading.tsx
    page.tsx               landing
    not-found.tsx, loading.tsx, layout.tsx, globals.css
  components/
    ui/                    shadcn/ui (restyled through tokens)
    layout/                Sidebar, Rail, BottomNav, Topbar, PageHeader, PlatformShell, Brand, ThemeToggle
    dashboard/             Panel, KpiRow, StatusDot, DemoBadge, ScoreOrb, DataTable, PillTabs, LiveDashboard …
    charts/                SplineChart, HatchedBarChart, SemiGauge, DotMatrix, ProgressList
    landing/               Hero, Problem, Solution, ArchitectureDiagram, Features, Team, Footer
    fault/ rul/ models/ datasets/ calibration/ settings/   page views (fault and RUL kept separate)
  hooks/                   useService, useLiveReadings, useNow
  lib/
    appwrite.ts            the single Appwrite client (Client, Account, TablesDB, Storage, Realtime)
    services/              typed data layer: readings, faults, rul, calibration, devices, health
    config.ts nav.ts format.ts images.ts utils.ts
  mock/                    ALL demo data + the mock stream (delete in one step later)
  styles/tokens.css        the whole theme
  types/                   SensorReading, FaultPrediction, RulEstimate, CalibrationRecord, Device …
public/images/{hero,sections,illustrations,placeholders}/
design-references/
docs/                      appwrite-schema.md, image-credits.md
```

**Data flow rule:** pages and components never import `appwrite` directly. They call
`src/lib/services`, which return `{ data, source }`. `source === "mock"` makes the Demo badge
appear automatically.

## Images

All photos are free-license (CC0, Public Domain Mark, CC BY 2.0). Each license was verified on its
source page. See [`docs/image-credits.md`](docs/image-credits.md). The credits are also shown on
the Settings/About page. Placeholders mark where the real test-rig photos and team photos go.

## Roadmap

- [ ] Create the Appwrite database/tables and switch `NEXT_PUBLIC_USE_MOCK_DATA` to `false`
- [ ] Raspberry Pi 5 uploader (Python) writing `sensor_readings`, `fault_predictions`, `rul_estimates`
- [ ] Real model metrics (accuracy, precision, recall, F1, confusion matrix, MAE, RMSE, R², latency) from training runs
- [ ] Real capacity-fade data from the NASA dataset and the rig; configure the EOL threshold
- [ ] Calibration records entered from bench measurements
- [ ] End-to-end response-time measurement (sensor → dashboard)
- [ ] Real team and test-rig photos
- [ ] Authentication for admin actions (Appwrite Account)
- [ ] Alerts / notifications on fault predictions
- [ ] Data export (CSV) for the exhibition evidence pack
- [ ] Production deployment (e.g. Vercel) and its domain as an Appwrite web platform
