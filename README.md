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

[Live Demo](#running-locally) · [Architecture](#architecture) · [Features](#features) · [API Docs](#api-reference)

</div>

---

## Overview

**SANKALP** (सं​कल्प — Sanskrit for "resolve/commitment") is a full-stack enterprise analytics command center built for Indian FMCG, pharma, and B2B companies. It unifies GST intelligence, distributor networks, customer analytics, and real-time sales telemetry into a single immersive interface with a 3D India map at its core.

> Built with Next.js 14, Three.js, Express, PostgreSQL, Prisma, and WebSocket — fully containerized with Docker Compose.

---

## Features

### 🗺️ 3D India Map
- **Extruded state polygons** with real geographic outlines for all 28 states + 8 UTs
- **Revenue-proportional tower heights** — Maharashtra towers above Lakshadweep at a glance
- **Growth band color coding**: 🟢 High Growth · 🔵 Optimal · 🟡 Monitor · 🔴 Recovery
- **8 Tier-1 city nodes** (Mumbai, Delhi, Bengaluru, Hyderabad, Chennai, Kolkata, Ahmedabad, Pune)
- **Bezier arc connections** between major commercial hubs
- **Interactive hover tooltips** showing 6 KPIs per state in real time
- Isometric camera with drag/pan/zoom controls

### 📊 31 Analytics Modes
| Category | Modes |
|---|---|
| **Executive** | Sankalp Brief, Boardroom Presentation, Investor Relations |
| **Spatial** | Sankalp Vision 3D, Dhyan Mode, Yugantar Time Travel |
| **Territory** | State Explorer, City Analytics, Pincode Intelligence, Constituency Analytics |
| **Tax & Compliance** | GST Command Center, ITC Optimizer, Compliance Calendar |
| **Distribution** | Distributor Network, Supply Chain, Inventory Panchayat |
| **Customer** | Customer 360, Loyalty Yatra, Churn Raksha |
| **Payments** | UPI Analytics, E-Commerce Dashboard, Social Commerce |
| **Finance** | MSME Health, Loan Eligibility, Govt Schemes |
| **AI** | AI Sahayak, Predictive Alerts, Auto Report Generator |
| **Seasonal** | Festival Calendar, Season Comparison, Campaign ROI |

### 🇮🇳 India-First Design
- **All 36 states/UTs** with GST codes, revenue, growth, EBITDA, UPI share, retailer count
- **6 Indian language support**: English, Hindi (हिंदी), Gujarati (ગુજરાતી), Marathi (मराठी), Bengali (বাংলা), Tamil (தமிழ்)
- **Indian Fiscal Year** (April → March) calendar and festival peak tracking (Diwali, Holi, Eid, Pongal)
- **GST slab analysis**: 0%, 5%, 12%, 18%, 28% with ITC reconciliation

### ⚡ Real-Time Data
- **WebSocket stream** broadcasting live `LIVE_SALE` events
- **REST API** for KPI summary, state leaderboard, GST analytics
- **PostgreSQL** with Prisma ORM and optimized indexes
- Rate-limited and helmet-secured Express backend

### 🎨 Premium UI/UX
- **Sora** display font · **Inter** body · **JetBrains Mono** data · **Noto Sans Devanagari** Hindi
- Glassmorphism cards with tricolor (saffron/white/green) top accent
- ACES filmic tone mapping with Unreal Bloom post-processing
- Framer Motion animated state rows with search, filter, and sort

---

## Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | Next.js 14 (App Router), React 18, TypeScript 5.5 |
| **3D Engine** | Three.js r166, ExtrudeGeometry, EffectComposer, UnrealBloomPass |
| **Animation** | Framer Motion 11 |
| **Styling** | Tailwind CSS 3.4 + Vanilla CSS design tokens |
| **Icons** | Lucide React |
| **Backend** | Express 4, Node.js 18, ts-node-dev |
| **Real-Time** | WebSocket (ws library) |
| **Database** | PostgreSQL 16, Prisma ORM 5 |
| **Security** | Helmet.js, express-rate-limit |
| **Infrastructure** | Docker Compose (frontend + backend + postgres) |

---

## Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        SANKALP Platform                          │
├──────────────────────┬──────────────────────┬───────────────────┤
│   Next.js Frontend   │   Express Backend     │   PostgreSQL DB   │
│   :3000              │   :4001               │   :5432           │
│                      │                       │                   │
│  ┌─────────────┐     │  REST API             │  Tables:          │
│  │ 3D India    │     │  GET /health          │  - transactions   │
│  │ Map Engine  │◄────┤  GET /api/kpi/summary │  - states         │
│  │ (Three.js)  │     │  GET /api/states/     │  - customers      │
│  └─────────────┘     │      leaderboard      │  - distributors   │
│                      │  GET /api/gst/        │                   │
│  ┌─────────────┐     │      analytics        │  Indexes on:      │
│  │ 31 Mode     │     │                       │  - state_code     │
│  │ Dashboard   │     │  WebSocket :4001      │  - created_at     │
│  │ Components  │◄────┤  LIVE_SALE events     │  - customer_id    │
│  └─────────────┘     │  (broadcast every 2s) │                   │
│                      │                       │                   │
│  ┌─────────────┐     │  Security:            │  ORM: Prisma 5    │
│  │ State Data  │     │  - Helmet headers     │                   │
│  │ 36 States   │     │  - Rate limiting      │                   │
│  │ + UTs       │     │  - CORS config        │                   │
│  └─────────────┘     │                       │                   │
└──────────────────────┴──────────────────────┴───────────────────┘
```

---

## Project Structure

```
sankalp/
├── src/
│   ├── app/
│   │   ├── globals.css          # Design system (tokens, glassmorphism, fonts)
│   │   ├── layout.tsx           # Root layout with Google Fonts
│   │   └── page.tsx             # Main entry + dynamic code splitting
│   ├── components/
│   │   ├── SankalpBriefMode.tsx # Executive dashboard (36-state table)
│   │   ├── SankalpVisionMode.tsx # 3D map host + hover tooltip
│   │   ├── SankalpHeader31.tsx  # Top navigation + language selector
│   │   ├── BharatDarshanMode.tsx # State/GST/Network explorer
│   │   ├── spatial/
│   │   │   ├── India3DMap.tsx   # ⭐ 3D India map (ExtrudeGeometry)
│   │   │   ├── KpiPillars.tsx   # Floating KPI overlay
│   │   │   ├── AiSwaram.tsx     # AI assistant panel
│   │   │   └── DhyanMode.tsx    # Focus/meditation mode
│   │   ├── modes/               # 31 specialized mode components
│   │   └── ui/
│   │       └── CountUp.tsx      # Animated number counter
│   ├── engine/
│   │   ├── SankalpEngine.ts     # Three.js scene, camera, bloom, OrbitControls
│   │   └── ParticleSystem.ts    # Background star field
│   ├── lib/
│   │   ├── indianStates.ts      # ⭐ All 36 states/UTs full dataset
│   │   ├── indiaMapData.ts      # ⭐ State polygon outlines + projection
│   │   └── translations.ts      # 6-language i18n strings
│   └── types/
│       ├── sankalp.ts           # Core types
│       └── sankalp31.ts         # 31 mode type definitions
├── backend/
│   ├── src/
│   │   └── server.ts            # Express + WebSocket server
│   └── prisma/
│       └── schema.prisma        # DB schema with indexes
├── docker-compose.yml           # 3-service orchestration
├── Dockerfile                   # Frontend build
├── backend/Dockerfile           # Backend build
└── README.md
```

---

## Running Locally

### Prerequisites
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) ≥ 24
- Git

### Quick Start

```bash
# 1. Clone the repository
git clone https://github.com/YOUR_USERNAME/sankalp.git
cd sankalp

# 2. Start all services (frontend + backend + postgres)
docker compose up --build

# 3. Open in browser
open http://localhost:3000
```

> **First run** takes ~2 minutes to build. Subsequent starts are instant (cached layers).

### Services

| Service | URL | Description |
|---|---|---|
| Frontend | http://localhost:3000 | Next.js app |
| Backend API | http://localhost:4001 | Express REST + WebSocket |
| Health Check | http://localhost:4001/health | Service status |
| State Leaderboard | http://localhost:4001/api/states/leaderboard | JSON |
| KPI Summary | http://localhost:4001/api/kpi/summary | JSON |
| GST Analytics | http://localhost:4001/api/gst/analytics | JSON |
| WebSocket | ws://localhost:4001 | Live sale events |

### Development (without Docker)

```bash
# Frontend
npm install
npm run dev        # → http://localhost:3000

# Backend (separate terminal)
cd backend
npm install
npx prisma generate
npm run dev        # → http://localhost:4001
```

---

## API Reference

### `GET /api/kpi/summary`
Returns top-level financial KPIs for the current fiscal year.

```json
{
  "revenue": 12847,
  "profit": 3421,
  "customers": 1284739,
  "digitalPct": 68,
  "upiDaily": 842
}
```

### `GET /api/states/leaderboard`
Returns top states ranked by revenue.

```json
[
  { "state": "Maharashtra", "code": "MH", "revenueCr": 3247, "growth": 18.2, "share": 28 },
  { "state": "Gujarat",     "code": "GJ", "revenueCr": 2841, "growth": 15.4, "share": 24 }
]
```

### `GET /api/gst/analytics`
Returns GST compliance data and ITC summary.

### `WebSocket ws://localhost:4001`
Streams `LIVE_SALE` events every 2 seconds:
```json
{
  "type": "LIVE_SALE",
  "data": {
    "amount": 12450,
    "state": "Maharashtra",
    "city": "Mumbai",
    "product": "FMCG Premium",
    "timestamp": "2024-10-15T14:23:11Z"
  }
}
```

---

## State Data Coverage

| Metric | Coverage |
|---|---|
| States | 28 (all) |
| Union Territories | 8 (all) |
| Data fields per state | Revenue, Growth YoY, EBITDA Margin, GST Filing Rate, Active Retailers, UPI Share, Lat/Lng, Hindi Name, Top City, Top Product, Growth Band |
| Growth bands | HIGH_GROWTH · OPTIMAL · MONITOR · RECOVERY |
| Tier-1 cities | 8 (with live telemetry) |
| Tier-2 cities | 6 |

---

## Environment Variables

Create `.env` in the `backend/` directory:

```env
DATABASE_URL="postgresql://sankalp:sankalp_pass@localhost:5432/sankalp_db"
PORT=4001
NODE_ENV=development
```

For Docker Compose, these are already configured in `docker-compose.yml`.

---

## Contributing

1. Fork the repository
2. Create your feature branch: `git checkout -b feature/amazing-mode`
3. Commit your changes: `git commit -m 'feat: add constituency analytics mode'`
4. Push to the branch: `git push origin feature/amazing-mode`
5. Open a Pull Request

### Commit Convention
This project follows [Conventional Commits](https://www.conventionalcommits.org/):
- `feat:` new feature
- `fix:` bug fix
- `refactor:` code refactor
- `style:` UI/CSS changes
- `docs:` documentation
- `chore:` build/config changes

---

## Roadmap

- [ ] Real SAP/Tally ERP data connector
- [ ] Mobile-responsive layout (React Native companion app)
- [ ] AI Sahayak — Gemini-powered conversational analytics
- [ ] Constituency-level district drilling
- [ ] Offline PWA mode with service worker caching
- [ ] Multi-tenant SaaS with company onboarding
- [ ] Export to PDF/Excel (boardroom reports)
- [ ] WhatsApp Business API alerts integration

---

## License

MIT License — see [LICENSE](LICENSE) for details.

---

<div align="center">

**Built with ❤️ for Bharat 🇮🇳**

_SANKALP — सं​कल्प — The resolve to build India's enterprise future_

</div>
