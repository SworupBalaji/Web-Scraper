// Run inside mongosh (see README). Safe to re-run: skips URLs that already exist as seed records.
const wsdb = db.getSiblingDB('webscraper');
if (!wsdb.getCollectionNames().includes('scraped_data')) wsdb.createCollection('scraped_data');
const col = wsdb.getCollection('scraped_data');

const docs = [
  { url: 'https://www.amazon.in', pageTitle: 'Amazon.in: Online Shopping India (sample)', scrapedDate: new Date('2025-10-04T18:45:00+05:30'),
    headings: ['Amazon.in - Online Shopping', "Today's Deals", 'Electronics', 'Home & Kitchen', 'Books'],
    links: [{ label: 'Deals', url: 'https://www.amazon.in/deals' }, { label: 'Mobiles', url: 'https://www.amazon.in/mobiles' }],
    products: [{ name: 'Sample Smartphone 128GB', price: 15000, currency: 'INR', url: 'https://www.amazon.in/p/sample-smartphone-128gb' }] },
  { url: 'https://www.flipkart.com', pageTitle: 'Online Shopping Site for Mobiles, Electronics, Fashion (sample)', scrapedDate: new Date('2025-10-04T17:20:00+05:30'),
    headings: ['Flipkart - Online Shopping App', 'Mobiles & Accessories', 'Electronics', 'Fashion', 'Home & Furniture'],
    links: [{ label: 'Mobiles', url: 'https://www.flipkart.com/mobiles' }, { label: 'Fashion', url: 'https://www.flipkart.com/fashion' }],
    products: [{ name: 'Sample Android Phone', price: 14000, currency: 'INR', url: 'https://www.flipkart.com/p/sample-android-phone' }] },
  { url: 'https://www.wikipedia.org', pageTitle: 'Wikipedia, the free encyclopedia (sample)', scrapedDate: new Date('2025-10-04T15:10:00+05:30'),
    headings: ['Wikipedia', 'Main Page', 'Featured article'],
    links: [{ label: 'Contents', url: 'https://www.wikipedia.org/contents' }], products: [] },
  { url: 'https://www.example.com', pageTitle: 'Example Domain (sample)', scrapedDate: new Date('2025-10-03T11:40:00+05:30'),
    headings: ['Example Domain'],
    links: [{ label: 'More information', url: 'https://www.example.com/more-information' }], products: [] },
].map((d) => ({ ...d, dataSource: 'simulated', origin: 'seed', createdAt: new Date(), updatedAt: new Date() }));

let inserted = 0;
docs.forEach((d) => {
  if (!col.findOne({ url: d.url, origin: 'seed' })) { col.insertOne(d); inserted++; }
});
print(`Inserted ${inserted} new record(s). Total documents: ${col.countDocuments()}`);
