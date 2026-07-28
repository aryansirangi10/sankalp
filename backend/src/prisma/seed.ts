import { PrismaClient, GstType } from '@prisma/client';

const prisma = new PrismaClient();

const STATES = [
  { code: 'MH', name: 'Maharashtra', gstCode: '27', lat: 19.7515, lng: 75.7139, tier: 'TIER-1' },
  { code: 'GJ', name: 'Gujarat', gstCode: '24', lat: 22.2587, lng: 71.1924, tier: 'TIER-1' },
  { code: 'DL', name: 'Delhi NCR', gstCode: '07', lat: 28.7041, lng: 77.1025, tier: 'TIER-1' },
  { code: 'KA', name: 'Karnataka', gstCode: '29', lat: 15.3173, lng: 75.7139, tier: 'TIER-1' },
  { code: 'TN', name: 'Tamil Nadu', gstCode: '33', lat: 11.1271, lng: 78.6569, tier: 'TIER-1' },
  { code: 'WB', name: 'West Bengal', gstCode: '19', lat: 22.9868, lng: 87.855, tier: 'TIER-2' },
  { code: 'UP', name: 'Uttar Pradesh', gstCode: '09', lat: 26.8467, lng: 80.9462, tier: 'TIER-2' },
  { code: 'TS', name: 'Telangana', gstCode: '36', lat: 18.1124, lng: 79.0193, tier: 'TIER-1' },
];

const CITIES = [
  { name: 'Mumbai', stateCode: 'MH', tier: 'Tier-1', lat: 19.076, lng: 72.8777 },
  { name: 'Pune', stateCode: 'MH', tier: 'Tier-1', lat: 18.5204, lng: 73.8567 },
  { name: 'Ahmedabad', stateCode: 'GJ', tier: 'Tier-1', lat: 23.0225, lng: 72.5714 },
  { name: 'Surat', stateCode: 'GJ', tier: 'Tier-2', lat: 21.1702, lng: 72.8311 },
  { name: 'New Delhi', stateCode: 'DL', tier: 'Tier-1', lat: 28.6139, lng: 77.209 },
  { name: 'Bengaluru', stateCode: 'KA', tier: 'Tier-1', lat: 12.9716, lng: 77.5946 },
  { name: 'Chennai', stateCode: 'TN', tier: 'Tier-1', lat: 13.0827, lng: 80.2707 },
  { name: 'Hyderabad', stateCode: 'TS', tier: 'Tier-1', lat: 17.385, lng: 78.4867 },
];

async function main() {
  console.log('🇮🇳 Seeding SANKALP Indian Business Database...');

  // Create States
  const createdStates: any = {};
  for (const st of STATES) {
    const s = await prisma.state.upsert({
      where: { stateCode: st.code },
      update: {},
      create: {
        stateCode: st.code,
        name: st.name,
        gstStateCode: st.gstCode,
        lat: st.lat,
        lng: st.lng,
        tier: st.tier,
      },
    });
    createdStates[st.code] = s;
  }

  // Create Cities
  const createdCities: any[] = [];
  for (const c of CITIES) {
    const st = createdStates[c.stateCode];
    if (st) {
      const city = await prisma.city.create({
        data: {
          stateId: st.id,
          name: c.name,
          tier: c.tier,
          lat: c.lat,
          lng: c.lng,
        },
      });
      createdCities.push(city);
    }
  }

  // Create Company
  const company = await prisma.company.create({
    data: {
      name: 'Stark Enterprise Bharat Pvt Ltd',
      gstin: '27AAACS1234F1Z5',
      pan: 'AAACS1234F',
      cin: 'U72900MH2024PTC123456',
    },
  });

  // Create Products with HSN Codes and GST Slabs
  const products = [
    { name: 'Amul Enterprise Dairy Pack', category: 'FMCG', hsn: '0402', gst: 5.0, mrp: 1200, trade: 1000 },
    { name: 'Tata Smart Sensor Array', category: 'Electronics', hsn: '8543', gst: 18.0, mrp: 15000, trade: 12000 },
    { name: 'Reliance Cloud Node Gen4', category: 'IT Software', hsn: '9983', gst: 18.0, mrp: 45000, trade: 38000 },
    { name: 'Mahindra Logistics Sensor', category: 'Auto Ancillary', hsn: '8708', gst: 28.0, mrp: 28000, trade: 22000 },
  ];

  const createdProducts: any[] = [];
  for (const p of products) {
    const prod = await prisma.product.create({
      data: {
        name: p.name,
        category: p.category,
        hsnCode: p.hsn,
        gstRate: p.gst,
        mrp: p.mrp,
        tradePrice: p.trade,
      },
    });
    createdProducts.push(prod);
  }

  // Create 50 Distributors across states
  const createdDistributors: any[] = [];
  for (let i = 1; i <= 50; i++) {
    const st = Object.values(createdStates)[i % Object.keys(createdStates).length] as any;
    const dist = await prisma.distributor.create({
      data: {
        companyId: company.id,
        stateId: st.id,
        name: `Bharat Vyapar Agency #${i}`,
        gstin: `${st.gstStateCode}ABCDE1234F1Z${i % 9}`,
        creditLimit: 5000000 + (i * 100000),
        outstanding: 1200000 + (i * 50000),
        agingDays: (i % 3) === 0 ? 60 : 30,
      },
    });
    createdDistributors.push(dist);
  }

  console.log('✅ SANKALP Indian Business Seeding Completed Cleanly!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
