const { verifyToken } = require('../utils/auth');
const { AppError } = require('./errorHandler');

/** Expects the header "Authorization: Bearer <token>". Sets req.user = { id, email }. */
function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  const payload = verifyToken(token);
  if (!payload) return next(new AppError(401, 'Authentication required. Please log in again.'));
  req.user = { id: payload.sub, email: payload.email };
  next();
}

module.exports = requireAuth;
