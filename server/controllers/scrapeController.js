const mongoose = require('mongoose');
const ScrapeRecord = require('../models/ScrapeRecord');
const validateUrl = require('../utils/validateUrl');
const { buildSampleData } = require('../utils/sampleData');
const { AppError } = require('../middleware/errorHandler');

const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

// A user can see shared seed samples (owner null) and their own records.
const visibleTo = (userId) => ({ $or: [{ owner: userId }, { owner: null }] });

exports.createScrape = wrap(async (req, res) => {
  const check = validateUrl(req.body && req.body.url);
  if (!check.valid) throw new AppError(400, check.message);
  const record = await ScrapeRecord.create({
    url: check.url,
    ...buildSampleData(check.url),
    scrapedDate: new Date(),
    dataSource: 'simulated',
    origin: 'user',
    owner: req.user.id,
  });
  res.status(201).json({ success: true, data: record });
});

exports.getHistory = wrap(async (req, res) => {
  const records = await ScrapeRecord.find(visibleTo(req.user.id), 'url pageTitle scrapedDate origin dataSource')
    .sort({ scrapedDate: -1, _id: -1 })
    .limit(200)
    .lean();
  res.json({ success: true, count: records.length, data: records });
});

exports.getRecord = wrap(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw new AppError(400, 'Invalid record ID.');
  const record = await ScrapeRecord.findOne({ _id: req.params.id, ...visibleTo(req.user.id) }).lean();
  if (!record) throw new AppError(404, 'Record not found. It may have been removed.');
  res.json({ success: true, data: record });
});

exports.deleteRecord = wrap(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw new AppError(400, 'Invalid record ID.');
  const record = await ScrapeRecord.findById(req.params.id).lean();
  if (!record) throw new AppError(404, 'Record not found. It may already have been deleted.');
  if (!record.owner) throw new AppError(403, 'Shared sample records cannot be deleted.');
  if (String(record.owner) !== req.user.id) throw new AppError(404, 'Record not found. It may already have been deleted.');
  await ScrapeRecord.deleteOne({ _id: record._id });
  res.json({ success: true, message: 'Record deleted.', data: { _id: record._id } });
});

exports.health = (req, res) => {
  const dbUp = mongoose.connection.readyState === 1;
  res.status(dbUp ? 200 : 503).json({ success: dbUp, status: dbUp ? 'ok' : 'degraded', database: dbUp ? 'connected' : 'disconnected' });
};
