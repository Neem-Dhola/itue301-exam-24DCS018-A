const parcelEvents = require('../events/parcelEvents');
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

parcelEvents.on('parcel-booked', async ({ trackingId, destinationCity, email }) => {
  try {
    console.log(`[NOTIFY] start ${new Date().toISOString()} ${trackingId}`);
    await delay(2000); // simulated SMS gateway
    console.log(`[NOTIFY] done ${new Date().toISOString()} ${trackingId} to ${destinationCity} (${email})`);
  } catch (err) {
    console.error('[NOTIFY] failed:', err.message);
  }
});
