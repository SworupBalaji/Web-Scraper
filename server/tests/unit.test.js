const test = require('node:test');
const assert = require('node:assert');
const validateUrl = require('../utils/validateUrl');
const { buildSampleData } = require('../utils/sampleData');

test('rejects empty, malformed and non-http URLs', () => {
  assert.equal(validateUrl('').valid, false);
  assert.equal(validateUrl('   ').valid, false);
  assert.equal(validateUrl(undefined).valid, false);
  assert.equal(validateUrl('not a url').valid, false);
  assert.equal(validateUrl('ftp://example.com').valid, false);
  assert.equal(validateUrl('javascript:alert(1)').valid, false);
  assert.equal(validateUrl('https://nodot').valid, false);
});

test('accepts http and https URLs', () => {
  assert.equal(validateUrl('https://www.example.com').valid, true);
  assert.equal(validateUrl(' http://example.com/path?q=1 ').url, 'http://example.com/path?q=1');
});

test('sample data is deterministic and complete', () => {
  const a = buildSampleData('https://www.flipkart.com');
  const b = buildSampleData('https://www.flipkart.com/anything');
  assert.deepEqual(a, b);
  assert.ok(a.pageTitle && a.headings.length && a.links.length && a.products.length);
  assert.ok(a.links.every((l) => l.label && l.url.startsWith('https://www.flipkart.com')));
});

test('unknown domains get generic sample data; some sites have no products', () => {
  const g = buildSampleData('https://acme.io');
  assert.match(g.pageTitle, /Acme/);
  assert.deepEqual(buildSampleData('https://www.wikipedia.org').products, []);
});
