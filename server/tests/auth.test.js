const test = require('node:test');
const assert = require('node:assert');
process.env.JWT_SECRET = 'test-secret-with-more-than-16-chars';
const { hashPassword, verifyPassword, signToken, verifyToken } = require('../utils/auth');

test('password hashing: correct password verifies, wrong one does not, salts differ', () => {
  const h = hashPassword('correct horse');
  assert.ok(h.startsWith('scrypt$'));
  assert.ok(!h.includes('correct horse'));
  assert.equal(verifyPassword('correct horse', h), true);
  assert.equal(verifyPassword('wrong', h), false);
  assert.notEqual(h, hashPassword('correct horse'));
  assert.equal(verifyPassword('x', undefined), false);
});

test('JWT: valid token round-trips', () => {
  const t = signToken({ sub: 'abc', email: 'a@b.co' });
  const p = verifyToken(t);
  assert.equal(p.sub, 'abc');
  assert.equal(p.email, 'a@b.co');
});

test('JWT: tampered, expired, malformed and wrong-secret tokens are rejected', () => {
  const t = signToken({ sub: 'abc' });
  const [h, , s] = t.split('.');
  const forged = Buffer.from(JSON.stringify({ sub: 'admin', exp: 9999999999 })).toString('base64url');
  assert.equal(verifyToken(`${h}.${forged}.${s}`), null);
  assert.equal(verifyToken(signToken({ sub: 'abc' }, -10)), null);
  assert.equal(verifyToken('not.a.token'), null);
  assert.equal(verifyToken(''), null);
  assert.equal(verifyToken(undefined), null);
  process.env.JWT_SECRET = 'a-different-secret-value-123';
  assert.equal(verifyToken(t), null);
  process.env.JWT_SECRET = 'test-secret-with-more-than-16-chars';
});

test('missing or short JWT_SECRET is refused', () => {
  const old = process.env.JWT_SECRET;
  process.env.JWT_SECRET = 'short';
  assert.throws(() => signToken({ sub: 'x' }), /JWT_SECRET/);
  process.env.JWT_SECRET = old;
});
