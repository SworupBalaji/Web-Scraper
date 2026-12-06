const mongoose = require('mongoose');

class AppError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

/** Reject DB-backed routes quickly when MongoDB is down. */
function requireDb(req, res, next) {
  if (mongoose.connection.readyState !== 1) {
    return next(new AppError(503, 'Database unavailable. Make sure the MongoDB container is running.'));
  }
  next();
}

function notFound(req, res, next) {
  next(new AppError(404, `Route not found: ${req.method} ${req.originalUrl}`));
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  let status = err.status || 500;
  let message = err.message;
  if (err.type === 'entity.parse.failed') { status = 400; message = 'Request body is not valid JSON.'; }
  else if (err instanceof mongoose.Error.ValidationError) { status = 400; message = 'Record failed validation.'; }
  else if (!err.status) { console.error(err); message = 'Something went wrong on the server.'; }
  res.status(status).json({ success: false, message });
}

module.exports = { AppError, requireDb, notFound, errorHandler };
