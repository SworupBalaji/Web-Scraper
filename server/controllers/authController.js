const User = require('../models/User');
const { hashPassword, verifyPassword, signToken } = require('../utils/auth');
const { AppError } = require('../middleware/errorHandler');

const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const publicUser = (u) => ({ id: u._id, name: u.name, email: u.email });
const authResponse = (u) => ({
  token: signToken({ sub: String(u._id), email: u.email }),
  user: publicUser(u),
});

exports.register = wrap(async (req, res) => {
  const { name, email, password } = req.body || {};
  if (typeof name !== 'string' || name.trim().length < 2) throw new AppError(400, 'Enter your name (at least 2 characters).');
  if (typeof email !== 'string' || !EMAIL_RE.test(email.trim())) throw new AppError(400, 'Enter a valid email address.');
  if (typeof password !== 'string' || password.length < 8) throw new AppError(400, 'Password must be at least 8 characters.');
  if (password.length > 128) throw new AppError(400, 'Password is too long (max 128 characters).');

  const cleanEmail = email.trim().toLowerCase();
  if (await User.exists({ email: cleanEmail })) throw new AppError(409, 'An account with this email already exists.');
  let user;
  try {
    user = await User.create({ name: name.trim(), email: cleanEmail, passwordHash: hashPassword(password) });
  } catch (err) {
    if (err && err.code === 11000) throw new AppError(409, 'An account with this email already exists.');
    throw err;
  }
  res.status(201).json({ success: true, data: authResponse(user) });
});

exports.login = wrap(async (req, res) => {
  const { email, password } = req.body || {};
  if (typeof email !== 'string' || typeof password !== 'string' || !email || !password) {
    throw new AppError(400, 'Enter your email and password.');
  }
  const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+passwordHash');
  // Same message for unknown email and wrong password.
  if (!user || !verifyPassword(password, user.passwordHash)) throw new AppError(401, 'Invalid email or password.');
  res.json({ success: true, data: authResponse(user) });
});

exports.me = wrap(async (req, res) => {
  const user = await User.findById(req.user.id);
  if (!user) throw new AppError(401, 'Account no longer exists.');
  res.json({ success: true, data: publicUser(user) });
});
