require('dotenv').config();
const app = require('./app');
const connectDB = require('./config/db');
const { seedSamples } = require('./scripts/seed');

const PORT = process.env.PORT || 5000;

(async () => {
  try {
    if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 16) {
      throw new Error('JWT_SECRET must be set and at least 16 characters long (see server/.env.example).');
    }
    await connectDB(process.env.MONGODB_URI);
    if (process.env.SEED_ON_START === 'true') {
      const n = await seedSamples();
      console.log(`Seed check complete (${n} new sample record(s) inserted).`);
    }
    app.listen(PORT, () => console.log(`API running at http://localhost:${PORT}/api`));
  } catch (err) {
    console.error('Could not start server:', err.message);
    console.error('Is the MongoDB container running? Try: docker compose up -d');
    process.exit(1);
  }
})();
