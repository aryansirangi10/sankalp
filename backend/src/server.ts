import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { createServer } from 'http';
import { WebSocketServer, WebSocket } from 'ws';
import { PrismaClient } from '@prisma/client';
import { syncTallyLedger } from './integrations/tallySync';

const app = express();
const server = createServer(app);
const wss = new WebSocketServer({ server });
const prisma = new PrismaClient();

app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(rateLimit({ windowMs: 15 * 60 * 1000, max: 100 }));

// 1. Health & Status
app.get('/health', (req, res) => {
  res.json({ status: 'OK', system: 'SANKALP Enterprise Backend', timestamp: new Date().toISOString() });
});

// 2. Executive KPI Summary Endpoint
app.get('/api/kpi/summary', (req, res) => {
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

// 3. 28-State Revenue Leaderboard Endpoint
app.get('/api/states/leaderboard', (req, res) => {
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
app.get('/api/gst/analytics', (req, res) => {
  res.json({
    cgstCr: 1156.23,
    sgstCr: 1156.23,
    igstCr: 842.10,
    totalGstCr: 3154.56,
    itcClaimedCr: 2980.12,
    itcEligibleCr: 3010.50,
    reconciliationAccuracy: '98.98%',
    complianceScore: '99.4/100',
  });
});

// 5. Tally Prime Live Sync API
app.post('/api/sync/tally', (req, res) => {
  try {
    const result = syncTallyLedger();
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: 'Tally sync failed' });
  }
});

// 6. WebSockets Live Transaction Streamer (Broadcasts new sales every 2.5s)
wss.on('connection', (ws: WebSocket) => {
  console.log('[WebSocket] Enterprise Client Connected to SANKALP Live Telemetry Stream');

  const interval = setInterval(() => {
    if (ws.readyState === WebSocket.OPEN) {
      const cities = ['Mumbai', 'Delhi', 'Bengaluru', 'Ahmedabad', 'Pune', 'Hyderabad', 'Chennai'];
      const randomCity = cities[Math.floor(Math.random() * cities.length)];
      const randomAmount = Math.floor(Math.random() * 450000) + 25000;
      ws.send(
        JSON.stringify({
          type: 'LIVE_SALE',
          timestamp: new Date().toISOString(),
          city: randomCity,
          amountINR: randomAmount,
          gstRate: '18%',
          paymentMethod: 'UPI_RAZORPAY',
        })
      );
    }
  }, 2500);

  ws.on('close', () => clearInterval(interval));
});

const PORT = process.env.PORT || 4001;
server.listen(PORT, () => {
  console.log(`SANKALP Enterprise Backend & WebSocket Server running on port ${PORT}`);
});
