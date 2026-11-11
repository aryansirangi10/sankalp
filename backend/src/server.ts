import express, { NextFunction, Request, Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import rateLimit from 'express-rate-limit';
import { createServer } from 'http';
import { WebSocketServer, WebSocket } from 'ws';
import { PrismaClient } from '@prisma/client';
import { syncTallyLedger } from './integrations/tallySync';
import gstRouter from './routes/analytics/gst';
import regionalRouter from './routes/analytics/regional';

const app = express();
const server = createServer(app);
const wss = new WebSocketServer({ server });
const prisma = new PrismaClient();

const corsOrigin = process.env.CORS_ORIGIN?.split(',').map((o) => o.trim()) ?? '*';

app.disable('x-powered-by');
app.use(helmet());
app.use(cors({ origin: corsOrigin }));
app.use(compression());
app.use(express.json({ limit: '100kb' }));
app.use(
  '/api',
  rateLimit({ windowMs: 60 * 1000, limit: 300, standardHeaders: 'draft-7', legacyHeaders: false })
);

// Static analytics payloads change rarely; let browsers reuse them briefly.
const cacheFor = (seconds: number) => (_req: Request, res: Response, next: NextFunction) => {
  res.set('Cache-Control', `public, max-age=${seconds}`);
  next();
};

// 1. Health & Status
app.get('/health', async (_req, res) => {
  let database: 'UP' | 'DOWN' = 'UP';
  try {
    await prisma.$queryRaw`SELECT 1`;
  } catch {
    database = 'DOWN';
  }
  res.json({
    status: 'OK',
    system: 'SANKALP Enterprise Backend',
    database,
    liveClients: wss.clients.size,
    uptimeSeconds: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
  });
});

// 2. Executive KPI Summary Endpoint
app.get('/api/kpi/summary', cacheFor(30), (_req, res) => {
  res.json({
    totalRevenueCr: 12847,
    growthYoYPercent: 12.5,
    ebitdaMarginPercent: 26.6,
    activeCustomersCount: 1284739,
    upiDailyCr: 842,
    digitalSharePercent: 68,
    gstReconciledPercent: 98.6,
  });
});

// 3. Top-State Revenue Leaderboard Endpoint
app.get('/api/states/leaderboard', cacheFor(30), (_req, res) => {
  res.json([
    { state: 'Maharashtra', code: 'MH', revenueCr: 3247, growth: 18.2, share: 28 },
    { state: 'Gujarat', code: 'GJ', revenueCr: 2841, growth: 15.4, share: 24 },
    { state: 'Delhi NCR', code: 'DL', revenueCr: 1947, growth: 12.8, share: 18 },
    { state: 'Karnataka', code: 'KA', revenueCr: 1542, growth: 22.4, share: 14 },
    { state: 'Tamil Nadu', code: 'TN', revenueCr: 1284, growth: 9.8, share: 10 },
    { state: 'Telangana', code: 'TS', revenueCr: 1042, growth: 20.1, share: 6 },
  ]);
});

// 4. GST Analytics & ITC Reconciliation Endpoint
app.get('/api/gst/analytics', cacheFor(30), (_req, res) => {
  res.json({
    cgstCr: 1156.23,
    sgstCr: 1156.23,
    igstCr: 842.1,
    totalGstCr: 3154.56,
    itcClaimedCr: 2980.12,
    itcEligibleCr: 3010.5,
    reconciliationAccuracy: '98.98%',
    complianceScore: '99.4/100',
  });
});

// 5. Detailed analytics routers
app.use('/api/gst', cacheFor(30), gstRouter);
app.use('/api/regional', cacheFor(30), regionalRouter);

// 6. Database-backed sales aggregation (populated by `npm run seed`)
app.get('/api/sales/by-state', async (_req, res) => {
  try {
    const rows = await prisma.sale.groupBy({
      by: ['state'],
      _sum: { amount: true },
      _count: { _all: true },
      orderBy: { _sum: { amount: 'desc' } },
    });
    res.json(
      rows.map((r) => ({
        state: r.state,
        totalAmountINR: Math.round((r._sum.amount ?? 0) * 100) / 100,
        invoices: r._count._all,
      }))
    );
  } catch (err) {
    console.error('[sales/by-state]', err);
    res.status(503).json({ error: 'Database unavailable' });
  }
});

// 7. Tally Prime Live Sync API
app.post('/api/sync/tally', (_req, res) => {
  try {
    res.json(syncTallyLedger());
  } catch {
    res.status(500).json({ error: 'Tally sync failed' });
  }
});

app.use((_req, res) => res.status(404).json({ error: 'Not found' }));

app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error('[unhandled]', err);
  res.status(500).json({ error: 'Internal server error' });
});

// 8. WebSocket live transaction stream.
// One shared ticker broadcasts to every client (instead of one timer per connection),
// and a heartbeat drops dead sockets so they don't accumulate.
const CITIES = ['Mumbai', 'Delhi', 'Bengaluru', 'Ahmedabad', 'Pune', 'Hyderabad', 'Chennai', 'Kolkata'];
const PAYMENT_METHODS = ['UPI_RAZORPAY', 'UPI_PHONEPE', 'UPI_GPAY', 'NETBANKING', 'CARD'];
const GST_RATES = ['5%', '12%', '18%', '28%'];
const pick = <T>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)];

const aliveSockets = new WeakSet<WebSocket>();

wss.on('connection', (ws: WebSocket) => {
  aliveSockets.add(ws);
  ws.on('pong', () => aliveSockets.add(ws));
  ws.on('error', (err) => console.warn('[WebSocket] client error', err.message));
  ws.send(JSON.stringify({ type: 'HELLO', timestamp: new Date().toISOString() }));
});

const saleTicker = setInterval(() => {
  if (wss.clients.size === 0) return;
  const payload = JSON.stringify({
    type: 'LIVE_SALE',
    timestamp: new Date().toISOString(),
    city: pick(CITIES),
    amountINR: Math.floor(Math.random() * 450000) + 25000,
    gstRate: pick(GST_RATES),
    paymentMethod: pick(PAYMENT_METHODS),
  });
  wss.clients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) client.send(payload);
  });
}, 2500);

const heartbeat = setInterval(() => {
  wss.clients.forEach((client) => {
    if (!aliveSockets.has(client)) {
      client.terminate();
      return;
    }
    aliveSockets.delete(client);
    client.ping();
  });
}, 30000);

const PORT = Number(process.env.PORT) || 4001;
server.listen(PORT, () => {
  console.log(`SANKALP Enterprise Backend & WebSocket Server running on port ${PORT}`);
});

const shutdown = (signal: string) => {
  console.log(`[${signal}] shutting down SANKALP backend...`);
  clearInterval(saleTicker);
  clearInterval(heartbeat);
  wss.clients.forEach((client) => client.terminate());
  wss.close();
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
  setTimeout(() => process.exit(1), 10000).unref();
};

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
