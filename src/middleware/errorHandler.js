const logger = require("../utils/logger");

function errorHandler(err, req, res, next) {
  const status = err.statusCode || 500;
  const code = err.code || (status >= 500 ? "INTERNAL_SERVER_ERROR" : "REQUEST_ERROR");

  logger.error(err.message || "Unhandled error", {
    path: req.originalUrl,
    method: req.method,
    status,
    code,
  });

  if (res.headersSent) {
    return next(err);
  }

  return res.status(status).json({
    error: status >= 500 ? "Internal server error" : err.message,
    code,
  });
}

module.exports = errorHandler;