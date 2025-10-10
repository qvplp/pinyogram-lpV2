const path = require('path');

const DEFAULT_PORT = 3000;
const DEFAULT_LOG_FORMAT = process.env.NODE_ENV === 'production' ? 'combined' : 'dev';

function loadAppConfig() {
  const port = parseInt(process.env.PORT || DEFAULT_PORT, 10);

  return {
    env: process.env.NODE_ENV || 'development',
    port: Number.isNaN(port) ? DEFAULT_PORT : port,
    trustProxy: process.env.TRUST_PROXY === 'true',
    logFormat: process.env.LOG_FORMAT || DEFAULT_LOG_FORMAT,
    staticRoot: process.env.STATIC_ROOT || path.join(__dirname, '..'),
    cors: {
      origin: process.env.CORS_ORIGIN?.split(',').map((origin) => origin.trim()).filter(Boolean) || '*',
      credentials: true
    }
  };
}

module.exports = {
  loadAppConfig
};
