// Tests insertion, retrieval and deletion against the real database.  Run: node scripts/dbCheck.js
require('dotenv').config();
const mongoose = require('mongoose');
const assert = require('assert');
const ScrapeRecord = require('../models/ScrapeRecord');
const User = require('../models/User');
const { buildSampleData } = require('../utils/sampleData');
const { hashPassword } = require('../utils/auth');

(async () => {
  await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 5000 });
  const url = 'https://dbcheck.example.com';
  const email = 'dbcheck@example.com';
  try {
    const rec = await ScrapeRecord.create({ url, ...buildSampleData(url), origin: 'user' });
    console.log('INSERT record  ok:', rec._id.toString());
    assert.ok(await ScrapeRecord.findById(rec._id), 'record not found after insert');
    console.log('RETRIEVE record ok');
    await ScrapeRecord.findByIdAndDelete(rec._id);
    assert.strictEqual(await ScrapeRecord.findById(rec._id), null, 'record still exists after delete');
    console.log('DELETE record  ok');

    await assert.rejects(ScrapeRecord.create({ url }), /validation/i);
    console.log('VALIDATION     ok (record without pageTitle is rejected)');

    const u = await User.create({ name: 'Db Check', email, passwordHash: hashPassword('password123') });
    assert.ok(await User.findById(u._id));
    await User.findByIdAndDelete(u._id);
    assert.strictEqual(await User.findById(u._id), null);
    console.log('USER insert/retrieve/delete ok');
    console.log('\nALL DATABASE CHECKS PASSED');
  } catch (err) {
    console.error('CHECK FAILED:', err.message);
    process.exitCode = 1;
  } finally {
    await ScrapeRecord.deleteMany({ url });
    await User.deleteMany({ email });
    await mongoose.disconnect();
  }
})();
