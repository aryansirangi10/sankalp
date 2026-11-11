import { PrismaClient } from '@prisma/client';
import { calculateGst } from '../services/gstCalculator';

const prisma = new PrismaClient();

// Seller is registered in Maharashtra; sales to other states are inter-state (IGST).
const SELLER_STATE = 'MH';

const CITIES = [
  { name: 'Mumbai', stateCode: 'MH' },
  { name: 'Pune', stateCode: 'MH' },
  { name: 'Ahmedabad', stateCode: 'GJ' },
  { name: 'Surat', stateCode: 'GJ' },
  { name: 'New Delhi', stateCode: 'DL' },
  { name: 'Bengaluru', stateCode: 'KA' },
  { name: 'Chennai', stateCode: 'TN' },
  { name: 'Hyderabad', stateCode: 'TS' },
  { name: 'Lucknow', stateCode: 'UP' },
  { name: 'Kolkata', stateCode: 'WB' },
];

const GST_RATES = [5, 12, 18, 28];
const SALE_COUNT = 500;

async function main() {
  console.log('🇮🇳 Seeding SANKALP sales ledger...');

  const year = new Date().getFullYear();
  const sales = Array.from({ length: SALE_COUNT }, (_, i) => {
    const city = CITIES[i % CITIES.length];
    const gstRate = GST_RATES[i % GST_RATES.length];
    const taxable = Math.round(25000 + Math.random() * 475000);
    const gst = calculateGst(taxable, gstRate, SELLER_STATE, city.stateCode);
    const daysAgo = Math.floor(Math.random() * 365);

    return {
      invoiceNumber: `INV-${year}-${String(i + 1).padStart(6, '0')}`,
      amount: Math.round(gst.totalAmount * 100) / 100,
      state: city.stateCode,
      city: city.name,
      gstRate: String(gstRate),
      isInterState: gst.isInterState,
      createdAt: new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000),
    };
  });

  const { count } = await prisma.sale.createMany({ data: sales, skipDuplicates: true });
  console.log(`✅ Seeded ${count} new sales (${SALE_COUNT - count} already existed).`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
