require('dotenv').config();
const mongoose = require('mongoose');
const Hub = require('./models/Hub');
const hubs = [
  { name: 'Vadodara Central', city: 'Vadodara', pincode: '390001', isOperational: true },
  { name: 'Anand Hub', city: 'Anand', pincode: '388001', isOperational: true },
  { name: 'Surat Hub', city: 'Surat', pincode: '395003', isOperational: false }
];
(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  for (const h of hubs) await Hub.updateOne({ name: h.name }, h, { upsert: true });
  console.log('Hubs seeded');
  await mongoose.disconnect();
})().catch((err) => { console.error(err.message); process.exit(1); });
