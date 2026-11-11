<div align="center">

# SANKALP · संकल्प

### Enterprise analytics command center for Indian FMCG & B2B businesses

Real-boundary 3D India map · 31 analytics modes · live sales telemetry · GST intelligence · 6 Indian languages

[![Next.js](https://img.shields.io/badge/Next.js-14.2-000000?logo=next.js&logoColor=white)](https://nextjs.org)
[![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Three.js](https://img.shields.io/badge/Three.js-r162-049EF4?logo=three.js&logoColor=white)](https://threejs.org)
[![Express](https://img.shields.io/badge/Express-4-000000?logo=express&logoColor=white)](https://expressjs.com)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15-4169E1?logo=postgresql&logoColor=white)](https://www.postgresql.org)
[![Prisma](https://img.shields.io/badge/Prisma-5-2D3748?logo=prisma&logoColor=white)](https://www.prisma.io)
[![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white)](https://docs.docker.com/compose/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

<img src="docs/screenshots/3d-map.jpg" alt="SANKALP 3D India map with revenue towers, city labels, trade arcs and a live sale beam" width="100%" />

</div>

---

## Contents

- [Overview](#overview)
- [Features](#features)
- [Screenshots](#screenshots)
- [Architecture](#architecture)
- [Tech stack](#tech-stack)
- [Getting started](#getting-started)
- [Configuration](#configuration)
- [API reference](#api-reference)
- [Project structure](#project-structure)
- [Engineering notes](#engineering-notes)
- [Deployment](#deployment)
- [Troubleshooting](#troubleshooting)
- [Known limitations](#known-limitations)
- [Contributing](#contributing)
- [Contributors](#contributors)
- [Credits & license](#credits--license)

---

## Overview

**SANKALP** (Sanskrit for *resolve*) is a full-stack analytics platform built around how Indian businesses actually operate: the April–March fiscal year, CGST/SGST/IGST, festival-driven demand, UPI-first payments and a distributor network spread across 28 states and 8 union territories.

It pairs an executive dashboard with an interactive **3D map of India built from real state boundaries**, streams **live sales over WebSockets**, and covers taxation, distribution, customers, digital payments, MSME finance and festival planning in **31 analytics modes**.

> **Note:** The dashboards ship with realistic **sample data** so the app works out of the box. Live sales, Tally sync and the seeded sales ledger come from the bundled backend. See [Known limitations](#known-limitations).

---

## Features

### 🗺️ 3D India map
- **Real boundaries** for all 36 states and UTs ([DataMeet](https://github.com/datameet/maps), Survey of India borders), simplified to 52 KB.
- **Metric switcher**: revenue, YoY growth, GST filing, UPI share or growth band. Towers animate to the new values with a staggered wave.
- **Click to focus**: the camera flies to a state and opens a KPI panel. Hovering shows a tooltip that follows the cursor.
- **Live sales beams**: every sale on the WebSocket stream fires a light beam and ripple at its city.
- **Trade arcs** with travelling particles, labelled city hubs, starfield, ground glow, bloom and an intro fly-in.

### 📊 Analytics
- **Executive brief**: AI summary, KPI tiles with sparklines, FY-vs-FY revenue chart with festival markers, a searchable 36-state leaderboard and a live sales feed.
- **31 modes across 10 categories**, from GST Command Center, ITC Optimizer and Compliance Calendar to Distributor Network, UPI Analytics, Churn Raksha and Campaign ROI.
- **Interactive charts** (area, bar, donut, gauge, ranked bars) with hover tooltips and a data-table view.
- **Yugantar what-if simulator**: GST, festival-surge and Tier-2 expansion levers with presets and a live monthly projection.
- **Boardroom mode**: a 10-slide presentation with keyboard navigation.

### ⚡ Productivity
- **⌘K / Ctrl+K command palette** to jump to any mode or state.
- **State profile drawer** from anywhere: monthly trend vs last year, KPIs vs the national average and "Show on 3D map".
- **Deep links**: every mode has its own URL (`/#gst_command_center`).
- **Tally Prime sync**, **CSV export** of state data and **WhatsApp share** of the daily brief.

### 🇮🇳 Built for India
- **6 languages**: English, हिन्दी, ગુજરાતી, मराठी, বাংলা, தமிழ், with self-hosted Noto fonts for every script.
- Lakh/crore number formatting, Indian fiscal months, festival calendar (Diwali, Holi, Navratri, Pongal).

---

## Screenshots

| | |
|---|---|
| <img src="docs/screenshots/executive-brief.jpg" alt="Executive brief dashboard" /> | <img src="docs/screenshots/3d-state-focus.jpg" alt="3D map focused on Karnataka with details panel" /> |
| **Executive brief**: KPIs, FY revenue trend, live sales, state leaderboard | **State focus**: click a state to fly to it |
| <img src="docs/screenshots/3d-growth-bands.jpg" alt="3D map coloured by growth band" /> | <img src="docs/screenshots/gst-command-center.jpg" alt="GST command center dashboard" /> |
| **Growth bands**: switch the metric the map encodes | **GST Command Center**: liability, ITC and filing status |
| <img src="docs/screenshots/yugantar-simulator.jpg" alt="Yugantar what-if simulator" /> | <img src="docs/screenshots/state-profile.jpg" alt="State profile drawer for Gujarat" /> |
| **Yugantar**: what-if scenarios with live projection | **State profile**: trend and national comparison |
| <img src="docs/screenshots/command-palette.jpg" alt="Command palette searching for UPI" /> | <img src="docs/screenshots/mobile.jpg" alt="Mobile layout" width="60%" /> |
| **Command palette** (⌘K) | **Responsive** down to phone width |

---

## Architecture

```mermaid
flowchart LR
    subgraph Browser
        UI["Next.js 14 app<br/>React · Tailwind · Framer Motion"]
        GL["Three.js engine<br/>3D India map"]
    end
    subgraph Backend["Backend (Node 18)"]
        API["Express REST API<br/>helmet · compression · rate limit"]
        WS["WebSocket broadcaster<br/>LIVE_SALE events"]
    end
    DB[("PostgreSQL 15<br/>via Prisma")]

    UI -- "REST (fetch + Zod validation)" --> API
    UI -- "WebSocket (auto-reconnect)" --> WS
    GL --- UI
    API --> DB
```

- The **frontend** is one client-rendered page. Each mode is a code-split chunk, prefetched while the browser is idle. The 3D map and its boundary data load only when you open the 3D view.
- The **backend** serves analytics endpoints, aggregates seeded sales from PostgreSQL, and broadcasts a live sale every 2.5 s to all clients through one shared ticker with heartbeat-based cleanup.
- **Docker Compose** runs all three services. The frontend ships as a Next.js standalone build and the backend as compiled JavaScript.

---

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS, Framer Motion, Lucide icons |
| 3D | Three.js: extruded geometry, OrbitControls, UnrealBloom post-processing |
| Charts | Custom SVG components (no chart library), colour palette validated for colour-blind safety and contrast |
| Fonts | `next/font`: Bricolage Grotesque, Plus Jakarta Sans, JetBrains Mono, Noto Sans (Devanagari, Gujarati, Bengali, Tamil) |
| Validation | Zod for API and WebSocket payloads |
| Backend | Node.js 18, Express 4, `ws`, helmet, compression, express-rate-limit |
| Database | PostgreSQL 15, Prisma 5 |
| Infrastructure | Docker, Docker Compose |

---

## Getting started

### Option 1: Docker (recommended)

**Prerequisite:** [Docker Desktop](https://www.docker.com/products/docker-desktop/), running.

```bash
git clone https://github.com/aryansirangi10/sankalp.git
cd sankalp
docker compose up --build
```

The first build takes a few minutes. Then open:

| Service | URL |
|---|---|
| App | http://localhost:3000 |
| API | http://localhost:4001/health |
| PostgreSQL | `localhost:5437` (user `postgres`, db `sankalp_db`) |

**Optional: load 500 sample GST invoices** into PostgreSQL (safe to run repeatedly):

```bash
docker exec sankalp_backend npm run seed:prod
```

Stop with `Ctrl + C`, then `docker compose down`. Add `-v` to also delete the database volume.

### Option 2: Local development

**Prerequisites:** Node.js 18+, and PostgreSQL (or just `docker compose up -d postgres`).

```bash
# Backend
cd backend
npm install
echo 'DATABASE_URL=postgresql://postgres:postgrespassword@localhost:5437/sankalp_db' > .env
npx prisma generate && npx prisma db push
npm run seed          # optional sample data
npm run dev           # http://localhost:4001

# Frontend (new terminal, repo root)
npm install
npm run dev           # http://localhost:3000
```

### Useful scripts

| Where | Command | What it does |
|---|---|---|
| root | `npm run dev` / `build` / `start` | Next.js dev server / production build / serve |
| root | `npm run typecheck` | Type-check the frontend |
| backend | `npm run dev` | API with auto-reload |
| backend | `npm run build` && `npm start` | Compile and run production server |
| backend | `npm run seed` | Seed sample sales (TypeScript) |

### Keyboard shortcuts

| Key | Action |
|---|---|
| `⌘K` / `Ctrl K` | Open the command palette |
| `D` | Toggle Dhyan focus mode (3D view) |
| `Esc` | Close drawer / palette / modal, clear 3D selection, exit Boardroom |
| `←` `→` | Previous / next slide in Boardroom |

---

## Configuration

| Variable | Used by | Default | Purpose |
|---|---|---|---|
| `NEXT_PUBLIC_API_URL` | frontend (build time) | `http://localhost:4001` | REST API base URL |
| `NEXT_PUBLIC_WS_URL` | frontend (build time) | `ws://localhost:4001` | Live sales WebSocket URL |
| `DATABASE_URL` | backend | set in `docker-compose.yml` | PostgreSQL connection string |
| `CORS_ORIGIN` | backend | `*` (Compose: `http://localhost:3000`) | Comma-separated allowed origins |
| `PORT` | backend | `4001` | API port |

`NEXT_PUBLIC_*` values are compiled into the client bundle. Change them via the `args` in `docker-compose.yml` and rebuild.

---

## API reference

Base URL: `http://localhost:4001`

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/health` | Service status, database status, connected live clients, uptime |
| `GET` | `/api/kpi/summary` | Headline KPIs: revenue, growth, margin, customers, UPI |
| `GET` | `/api/states/leaderboard` | Top states by revenue |
| `GET` | `/api/gst/analytics` | CGST / SGST / IGST totals and ITC reconciliation |
| `GET` | `/api/gst/summary` | GST slab breakdown and return filing status |
| `GET` | `/api/regional/states` | State-wise performance |
| `GET` | `/api/sales/by-state` | Seeded sales aggregated per state (PostgreSQL) |
| `POST` | `/api/sync/tally` | Run a Tally Prime / GSTN sync (simulated connector) |
| `WS` | `ws://localhost:4001` | Live sale stream |

**WebSocket message**

```json
{
  "type": "LIVE_SALE",
  "timestamp": "2026-11-11T05:31:13.691Z",
  "city": "Bengaluru",
  "amountINR": 447210,
  "gstRate": "18%",
  "paymentMethod": "UPI_PHONEPE"
}
```

`/api` routes are rate-limited to 300 requests per minute per IP, and static analytics responses are cached for 30 s.

---

## Project structure

```
sankalp/
├── src/
│   ├── app/                    # Next.js entry: layout (fonts), page (routing, palette, drawer), globals.css
│   ├── components/
│   │   ├── charts/             # SVG chart library: area, bar, donut, gauge, bar list, sparkline
│   │   ├── modes/              # ModeDashboard + modeConfigs (25 config-driven modes), Yugantar, AI Sahayak
│   │   ├── spatial/            # India3DMap, map metrics, KPI strip, Dhyan mode, AI assistant
│   │   ├── ui/                 # Command palette, state drawer, modals, loaders, background canvas
│   │   ├── SankalpBriefMode.tsx
│   │   ├── SankalpVisionMode.tsx
│   │   └── SankalpHeader31.tsx
│   ├── engine/SankalpEngine.ts # Three.js renderer, camera fly-to, single shared render loop
│   ├── hooks/                  # useLiveSales (WebSocket + reconnect), useEscapeKey
│   ├── lib/                    # State dataset, geo data, API client, Zod schemas, formatters, i18n
│   └── types/                  # Mode and category definitions
├── backend/
│   ├── src/server.ts           # Express API + WebSocket server
│   ├── src/routes/analytics/   # GST and regional routers
│   ├── src/services/           # GST calculator (intra/inter-state split)
│   ├── src/prisma/seed.ts      # Sample sales ledger
│   └── prisma/schema.prisma
├── docs/screenshots/
├── docker-compose.yml
└── Dockerfile                  # Multi-stage Next.js standalone build
```

---

## Engineering notes

A few decisions that keep a dashboard this visual fast:

- **One render loop for the whole 3D scene.** Animation, hover raycasting (at most once per frame) and camera tweens share the engine's `requestAnimationFrame` loop. The loop pauses when the tab is hidden.
- **No per-frame React work.** Animated numbers write straight to the DOM, the 3D tooltip is positioned through a ref, and the typewriter re-renders only its own text.
- **Cheap background.** Gradients and the Ashok Chakra are pre-rendered offscreen. The canvas runs at 30 fps and stops behind the 3D view or with reduced motion.
- **Compact geometry.** State boundaries are simplified with mapshaper and delta-encoded (52 KB). Walls use unlit materials so thousands of thin side faces don't shimmer.
- **Code-splitting with idle prefetch**, self-hosted fonts and optimized package imports keep first load around 170 kB of JS.
- **Accessible charts.** Legends and labels mean identity never relies on colour alone, every chart has a data-table view, and `prefers-reduced-motion` is respected throughout.

---

## Deployment

The simplest production setup is a single Linux server running Docker:

```bash
git clone https://github.com/aryansirangi10/sankalp.git && cd sankalp
# Point the client at your public API before building:
#   docker-compose.yml → frontend.build.args → NEXT_PUBLIC_API_URL / NEXT_PUBLIC_WS_URL
#   docker-compose.yml → backend.environment → CORS_ORIGIN=https://your-frontend-domain
docker compose up -d --build
```

Put a reverse proxy (Nginx, Caddy) in front for HTTPS. Use `wss://` for the WebSocket URL when serving over HTTPS, and change the default database password.

You can also host the frontend and backend separately, e.g. the frontend on Vercel and the backend plus PostgreSQL on any Docker-capable host. Set the variables from [Configuration](#configuration) on each side.

---

## Troubleshooting

| Problem | Fix |
|---|---|
| `port is already allocated` | Another app is using 3000, 4001 or 5437. Stop it or change the left-hand port in `docker-compose.yml`. |
| Build fails with a `next/font` error | Fonts are downloaded from Google during the build. A network hiccup can fail it; run the build again. |
| Live sales show **Offline** | The backend isn't reachable at `NEXT_PUBLIC_WS_URL`. Check `docker compose ps` and `http://localhost:4001/health`. |
| Tally sync shows an error | The API is unreachable, or `CORS_ORIGIN` doesn't include the page's origin. |
| 3D map is blank | WebGL is disabled. Enable hardware acceleration or try the latest Chrome, Edge or Firefox. |
| Build runs out of memory | Docker Desktop → Settings → Resources → give it at least 4 GB RAM. |

---

## Known limitations

- **Sample data:** KPIs, charts and state figures are realistic sample data in `src/lib` and `modeConfigs.tsx`. Live sales, Tally sync and `/api/sales/by-state` come from the backend.
- **AI Sahayak** answers from the local dataset with rules; no external AI service is called.
- **No authentication** yet. Add it before exposing real business data.
- **Tally sync** is a simulated connector that returns realistic results.

---

## Contributing

1. Fork the repository and create a branch: `git checkout -b feature/my-change`
2. Make your change and run `npm run typecheck` (and `npm run build` in `backend/` for API changes)
3. Commit using [Conventional Commits](https://www.conventionalcommits.org/) (`feat:`, `fix:`, `perf:` …)
4. Open a pull request describing what changed and why

---

## Contributors

We welcome contributions from developers, analysts, designers and operators working on India-first business intelligence, dashboard instrumentation and data storytelling. Please keep the contribution workflow open, collaborative, and respectful of the project’s business context.

- Core project direction and design iteration continue through the SANKALP repository.
- Contributions are maintained through the standard GitHub pull request workflow documented above.

## Credits & license

- **India state boundaries:** [DataMeet India community](https://github.com/datameet/maps) (`States/Admin2`), licensed [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Simplified with [mapshaper](https://github.com/mbloch/mapshaper) and stored in `src/lib/geo/indiaStates.json`.
- **Code:** released under the [MIT License](LICENSE).

<div align="center">
<br/>

**Built for Bharat 🇮🇳**

</div>
