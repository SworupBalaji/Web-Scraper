const ScrapeRecord = require('../models/ScrapeRecord');
const { buildSampleData } = require('../utils/sampleData');

const SEEDS = [
  ['https://www.amazon.in', '2025-10-04T18:45:00+05:30'],
  ['https://www.flipkart.com', '2025-10-04T17:20:00+05:30'],
  ['https://www.wikipedia.org', '2025-10-04T15:10:00+05:30'],
  ['https://www.example.com', '2025-10-03T11:40:00+05:30'],
];

/** Idempotent: inserts a seed record only if that seed URL does not exist yet. */
async function seedSamples() {
  let inserted = 0;
  for (const [url, date] of SEEDS) {
    const r = await ScrapeRecord.updateOne(
      { url, origin: 'seed' },
      { $setOnInsert: { url, ...buildSampleData(url), scrapedDate: new Date(date), dataSource: 'simulated', origin: 'seed' } },
      { upsert: true }
    );
    inserted += r.upsertedCount || 0;
  }
  return inserted;
}

module.exports = { seedSamples };

// `npm run seed`
if (require.main === module) {
  require('dotenv').config();
  const mongoose = require('mongoose');
  mongoose
    .connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 5000 })
    .then(seedSamples)
    .then((n) => console.log(`Inserted ${n} new sample record(s).`))
    .catch((e) => { console.error('Seed failed:', e.message); process.exitCode = 1; })
    .finally(() => mongoose.disconnect());
}
