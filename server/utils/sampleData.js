/**
 * Simulated scraping: no network request is ever made.
 * Output depends only on the hostname, so the same URL always gives the same sample data.
 */
const templates = {
  'amazon.in': {
    pageTitle: 'Amazon.in: Online Shopping India (sample)',
    headings: ['Amazon.in - Online Shopping', "Today's Deals", 'Electronics', 'Home & Kitchen', 'Books'],
    links: ['Deals', 'Mobiles', 'Fashion', 'Customer Service'],
    products: [
      ['Sample Smartphone 128GB', 15000],
      ['Sample Wireless Earbuds', 2000],
      ['Sample Cotton T-Shirt', 500],
    ],
  },
  'flipkart.com': {
    pageTitle: 'Online Shopping Site for Mobiles, Electronics, Fashion (sample)',
    headings: ['Flipkart - Online Shopping App', 'Mobiles & Accessories', 'Electronics', 'Fashion', 'Home & Furniture'],
    links: ['Mobiles', 'Fashion', 'Electronics', 'Grocery'],
    products: [
      ['Sample Android Phone', 14000],
      ['Sample Neckband Headphones', 1500],
      ['Sample Running Shoes', 1200],
    ],
  },
  'wikipedia.org': {
    pageTitle: 'Wikipedia, the free encyclopedia (sample)',
    headings: ['Wikipedia', 'Main Page', 'Featured article', 'In the news', 'On this day'],
    links: ['Contents', 'Current events', 'Random article', 'About'],
    products: [],
  },
  'example.com': {
    pageTitle: 'Example Domain (sample)',
    headings: ['Example Domain'],
    links: ['More information'],
    products: [],
  },
};

const titleCase = (s) => s.charAt(0).toUpperCase() + s.slice(1);

function templateFor(hostname) {
  const host = hostname.replace(/^www\./, '').toLowerCase();
  const key = Object.keys(templates).find((k) => host === k || host.endsWith('.' + k));
  if (key) return templates[key];
  const brand = titleCase(host.split('.')[0]);
  return {
    pageTitle: `${brand} - Home (sample)`,
    headings: [`Welcome to ${brand}`, 'About Us', 'Services', 'Contact'],
    links: ['About', 'Services', 'Contact'],
    products: host.length % 2 === 0 ? [[`${brand} Sample Product A`, 999], [`${brand} Sample Product B`, 1999]] : [],
  };
}

function buildSampleData(rawUrl) {
  const parsed = new URL(rawUrl);
  const t = templateFor(parsed.hostname);
  const base = `${parsed.protocol}//${parsed.host}`;
  const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  return {
    pageTitle: t.pageTitle,
    headings: [...t.headings],
    links: t.links.map((label) => ({ label, url: `${base}/${slug(label)}` })),
    products: t.products.map(([name, price]) => ({ name, price, currency: 'INR', url: `${base}/p/${slug(name)}` })),
  };
}

module.exports = { buildSampleData };
