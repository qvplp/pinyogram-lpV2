function notFoundHandler(req, res, next) {
  res.status(404).json({
    error: 'Not Found',
    path: req.originalUrl
  });
}

function errorHandler(err, req, res, next) { // eslint-disable-line no-unused-vars
  const status = err.status || 500;
  const message = err.message || 'Unexpected server error';

  if (process.env.NODE_ENV !== 'production') {
    console.error(err); // eslint-disable-line no-console
  }

  res.status(status).json({
    error: message
  });
}

module.exports = {
  notFoundHandler,
  errorHandler
};
