const mongoose = require('mongoose');

const linkSchema = new mongoose.Schema(
  { label: { type: String, required: true }, url: { type: String, required: true } },
  { _id: false }
);
const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    price: { type: Number, default: null },
    currency: { type: String, default: 'INR' },
    url: { type: String, default: '' },
  },
  { _id: false }
);

const scrapeRecordSchema = new mongoose.Schema(
  {
    url: { type: String, required: true, trim: true },
    pageTitle: { type: String, required: true },
    scrapedDate: { type: Date, required: true, default: Date.now },
    headings: { type: [String], default: [] },
    links: { type: [linkSchema], default: [] },
    products: { type: [productSchema], default: [] },
    // extra metadata
    dataSource: { type: String, default: 'simulated' },
    origin: { type: String, enum: ['user', 'seed'], default: 'user' },
    // null for shared seed samples; the user's id for records they scraped
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null, index: true },
  },
  { timestamps: true, collection: 'scraped_data' }
);

scrapeRecordSchema.index({ scrapedDate: -1 });

module.exports = mongoose.model('ScrapeRecord', scrapeRecordSchema);
