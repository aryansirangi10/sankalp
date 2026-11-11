# SANKALP — Enterprise Analytics Command Center

<div align="center">

![SANKALP Banner](https://img.shields.io/badge/SANKALP-Enterprise%20Analytics-FF6B35?style=for-the-badge&logoColor=white)
![Next.js](https://img.shields.io/badge/Next.js-14-black?style=for-the-badge&logo=next.js)
![Three.js](https://img.shields.io/badge/Three.js-3D%20Map-049EF4?style=for-the-badge&logo=three.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5.5-3178C6?style=for-the-badge&logo=typescript)
![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?style=for-the-badge&logo=docker)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-336791?style=for-the-badge&logo=postgresql)

**India's premier AI-powered FMCG/B2B enterprise analytics platform**  
_31 intelligent modes · 36 states & UTs · Real-time WebSocket telemetry · 3D India Map_

</div>

---

> **⚠️ Important for new visitors:**  
> This project runs **locally on your own computer**. `localhost:3000` is not a public URL — it only works on the machine where you start the app.  
> To run and view this project, follow the **Quick Start** guide below.  
> To share it publicly with others online, see the **Deployment** section.

---

## 🚀 Quick Start (Run on Your Computer)

You only need **one tool** installed: [Docker Desktop](https://www.docker.com/products/docker-desktop/)

### Step 1 — Install Docker Desktop

Download and install Docker Desktop for your OS:

| OS | Download Link |
|---|---|
| macOS | https://docs.docker.com/desktop/install/mac-install/ |
| Windows | https://docs.docker.com/desktop/install/windows-install/ |
| Linux | https://docs.docker.com/desktop/install/linux-install/ |

> After installing, **open Docker Desktop** and wait for it to show "Docker is running" (green icon in system tray).

---

### Step 2 — Clone This Repository

Open your **Terminal** (macOS/Linux) or **Command Prompt** (Windows) and run:

```bash
git clone https://github.com/aryansirangi10/sankalp.git
cd sankalp
```

> Don't have Git? Download it from https://git-scm.com/downloads

---

### Step 3 — Start the App

Run this single command inside the `sankalp` folder:

```bash
docker compose up --build
```

This will automatically:
- ✅ Install all dependencies
- ✅ Set up the PostgreSQL database
- ✅ Build the frontend (Next.js)
- ✅ Start the backend API (Express)
- ✅ Connect everything together

> **First run takes ~2–3 minutes** to download and build everything.  
> Subsequent runs are instant (everything is cached).

You'll know it's ready when you see this in the terminal:

```
✓ Ready on http://localhost:3000
SANKALP Backend running on port 4001
```

---

### Step 4 — Open in Your Browser

Once you see "Ready", open your browser and go to:

```
http://localhost:3000
```

> 🔒 **Remember:** This URL only works on **your computer**.  
> Friends and colleagues cannot visit this link — it's not on the internet.  
> See [Deployment](#-deployment--sharing-publicly) below to share it publicly.

---

### Step 5 — Stop the App

When you're done, press `Ctrl + C` in the terminal, then run:

```bash
docker compose down
```

To start it again later (no rebuild needed):

```bash
docker compose up
```

### Optional — Load Sample Sales Into the Database

With the app running, seed 500 sample GST invoices into PostgreSQL (safe to run more than once):

```bash
docker exec sankalp_backend npm run seed:prod
```

They are then served by `GET /api/sales/by-state`.

---

## 🌐 Deployment — Sharing Publicly

To let **anyone in the world** access SANKALP, you need to deploy it to a cloud server. Here are the best free options:

### Option A — Railway (Recommended, easiest, free tier)

Railway can host the entire stack (frontend + backend + database) in one click.

1. Go to **https://railway.app** and sign up (free)
2. Click **"New Project" → "Deploy from GitHub repo"**
3. Select `aryansirangi10/sankalp`
4. Railway will auto-detect `docker-compose.yml` and deploy everything
5. You'll get a public URL like `https://sankalp-production.up.railway.app`

[![Deploy on Railway](https://railway.app/button.svg)](https://railway.app/new/template)

---

### Option B — Render (Free tier available)

1. Go to **https://render.com** → Sign up
2. **New → Web Service → Connect GitHub → `aryansirangi10/sankalp`**
3. For the database, create a **New → PostgreSQL** service
4. Set `DATABASE_URL` environment variable from the Render dashboard
5. Your app gets a URL like `https://sankalp.onrender.com`

> ⚠️ Render free tier **sleeps after 15 min of inactivity** — first visit may take 30 seconds.

---

### Option C — Vercel (Frontend only)

If you only want the frontend (no live WebSocket/backend):

```bash
npm install -g vercel
vercel --prod
```

> The 3D map and UI will work. Real-time WebSocket events won't work without a separate backend.

---

### Option D — Your Own VPS (DigitalOcean / AWS / Hetzner)

For full control on a cloud server (Ubuntu recommended):

```bash
# On your server:
git clone https://github.com/aryansirangi10/sankalp.git
cd sankalp
docker compose up -d --build

# App runs on port 3000. Point your domain with Nginx.
```

---

## 📦 What's in This Project

```
sankalp/
├── src/
│   ├── app/
│   │   ├── globals.css          # Design system (glassmorphism, fonts, tokens)
│   │   ├── layout.tsx           # Root layout with Google Fonts
│   │   └── page.tsx             # Main entry + 31 mode routing
│   ├── components/
│   │   ├── SankalpBriefMode.tsx # Executive dashboard — 36 state table
│   │   ├── SankalpVisionMode.tsx # 3D India map host + hover tooltips
│   │   ├── SankalpHeader31.tsx  # Navigation + language selector
│   │   ├── BharatDarshanMode.tsx # State/GST/Network explorer
│   │   ├── spatial/
│   │   │   ├── India3DMap.tsx   # ⭐ 3D map — extruded state polygons
│   │   │   └── KpiPillars.tsx   # Floating KPI overlay
│   │   └── modes/               # 31 specialized analytics mode views
│   ├── engine/
│   │   └── SankalpEngine.ts     # Three.js scene, camera, bloom, controls
│   ├── hooks/
│   │   └── useLiveSales.ts      # WebSocket live-sales feed with auto-reconnect
│   └── lib/
│       ├── api.ts               # Backend client (timeouts + Zod validation)
│       ├── indianStates.ts      # All 36 states + UTs full dataset
│       ├── indiaMapData.ts      # State polygon outlines + projection math
│       └── translations.ts      # 6-language i18n (EN/HI/GU/MR/BN/TA)
├── backend/
│   ├── src/server.ts            # Express + WebSocket API server
│   ├── src/routes/analytics/    # GST & regional analytics routers
│   ├── src/prisma/seed.ts       # Sample sales ledger seeder
│   └── prisma/schema.prisma     # PostgreSQL schema with indexes
├── docker-compose.yml           # ← Start everything with one command
├── Dockerfile                   # Frontend container
└── backend/Dockerfile           # Backend container
```

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | Next.js 14 (App Router), React 18, TypeScript 5.5 |
| **3D Engine** | Three.js r166, ExtrudeGeometry, UnrealBloom post-processing |
| **Animation** | Framer Motion 11 |
| **Styling** | Tailwind CSS 3.4 + Custom CSS design tokens |
| **Fonts** | Sora (display) · Inter (body) · JetBrains Mono (data) · Noto Sans Devanagari |
| **Backend** | Express 4, Node.js 18, WebSocket (ws) |
| **Database** | PostgreSQL 16, Prisma ORM 5 |
| **Security** | Helmet.js, express-rate-limit |
| **Infrastructure** | Docker Compose (3 containers) |

---

## 🗺️ 3D India Map Features

- **Real state boundaries** for all 28 states + 8 Union Territories (DataMeet data, Survey of India boundaries)
- **Metric switcher** — Revenue, YoY growth, GST filing, UPI share or Growth band; towers re-animate to the new metric
- **Click a state** to fly the camera to it and open its KPI panel; **hover** for a tooltip that follows the cursor
- **Live sales beams** — every sale from the WebSocket stream fires a light beam and ripple at its city
- **Trade arcs** between Tier-1 hubs with travelling particles, labelled city nodes, starfield and bloom
- Intro camera fly-in, **Reset view**, drag / pan / zoom, and **D** for Dhyan focus mode

## ✨ App Features

- **⌘K / Ctrl+K command palette** — jump to any of the 31 modes or 36 states/UTs
- **State profile drawer** — click a state anywhere (leaderboard, charts, 3D map, palette) for its monthly trend vs last year and KPIs vs the national average
- **Interactive charts** on every mode — area, bar, donut, gauges and ranked bars with hover tooltips and a data-table view
- **Yugantar what-if simulator** with scenario presets and a live monthly projection
- **Live sales feed**, Tally sync, CSV export and WhatsApp share
- Self-hosted fonts (Bricolage Grotesque, Plus Jakarta Sans, JetBrains Mono, Noto Sans for Devanagari/Gujarati/Bengali/Tamil), animated page transitions and reduced-motion support

---

## 📊 State Data Coverage

All **36 states and Union Territories** with:

| Field | Example |
|---|---|
| Revenue (FY 24-25) | ₹3,247 Cr |
| YoY Growth | +18.2% |
| EBITDA Margin | 29.4% |
| GST Filing Rate | 97.2% |
| Active Retailers | 42,800 |
| UPI Share | 74% |
| Top City | Mumbai |
| Top Product | FMCG Premium |
| Hindi Name | महाराष्ट्र |
| Growth Band | HIGH_GROWTH |

---

## 🌐 API Reference

All API endpoints are available at `http://localhost:4001` when running locally.

| Endpoint | Description |
|---|---|
| `GET /health` | Service health, database status, live client count |
| `GET /api/kpi/summary` | Top-level KPIs (revenue, profit, customers) |
| `GET /api/states/leaderboard` | Top states ranked by revenue |
| `GET /api/gst/analytics` | GST compliance and ITC data |
| `GET /api/gst/summary` | GST slab breakdown and filing status |
| `GET /api/regional/states` | State-wise performance |
| `GET /api/sales/by-state` | Seeded sales aggregated per state (from PostgreSQL) |
| `POST /api/sync/tally` | Tally Prime / GSTN sync (used by the Tally Sync button) |
| `WS  ws://localhost:4001` | Live sale event stream (shown on the Brief page) |

### Configuration

| Variable | Where | Default | Purpose |
|---|---|---|---|
| `NEXT_PUBLIC_API_URL` | frontend (build arg) | `http://localhost:4001` | Backend REST base URL |
| `NEXT_PUBLIC_WS_URL` | frontend (build arg) | `ws://localhost:4001` | Live sales WebSocket URL |
| `CORS_ORIGIN` | backend | `*` (compose: `http://localhost:3000`) | Comma-separated allowed origins |
| `DATABASE_URL` | backend | set in compose | PostgreSQL connection string |

When deploying, set the two `NEXT_PUBLIC_*` values to your public backend URL and `CORS_ORIGIN` to your frontend URL.

### Tips

- Every mode has its own URL (e.g. `http://localhost:3000/#gst_command_center`), so refresh, back/forward and shared links keep your place.
- In the 3D view press **D** for Dhyan focus mode; in Boardroom use **← →** and **Esc**.

---

## ❓ Troubleshooting

**Problem: `docker compose` command not found**
```bash
# Try with a hyphen:
docker-compose up --build
```

**Problem: Port 3000 already in use**
```bash
# Find and stop what's using port 3000:
lsof -ti:3000 | xargs kill -9
# Then restart:
docker compose up
```

**Problem: Build fails / out of memory**  
Open Docker Desktop → Settings → Resources → increase RAM to at least **4 GB**

**Problem: App loads but 3D map is black**  
Your browser may not support WebGL. Try Chrome or Edge (latest version).

**Problem: `git clone` fails**  
Make sure Git is installed: https://git-scm.com/downloads

---

## 🤝 Contributing

1. Fork this repo on GitHub
2. Clone your fork: `git clone https://github.com/YOUR_USERNAME/sankalp.git`
3. Create a branch: `git checkout -b feature/your-feature`
4. Make changes and commit: `git commit -m "feat: describe your change"`
5. Push: `git push origin feature/your-feature`
6. Open a Pull Request on GitHub

---

## 🙏 Data Credits

India state boundaries: [DataMeet India community](https://github.com/datameet/maps) (`States/Admin2`), licensed [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Simplified with mapshaper and stored in `src/lib/geo/indiaStates.json`.

## 📄 License

MIT License — free to use, modify, and distribute.

---

<div align="center">

**Built with ❤️ for Bharat 🇮🇳**

_SANKALP — सं​कल्प — The resolve to build India's enterprise future_

⭐ **Star this repo** if you found it useful!

</div>
