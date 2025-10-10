const path = require('path');

const DEFAULT_DIALECT = 'sqlite';
const DEFAULT_SQLITE_FILENAME = path.join(__dirname, '..', 'data', 'database.db');

function parseBoolean(value, defaultValue = false) {
  if (value === undefined) {
    return defaultValue;
  }
  return ['true', '1', 'yes'].includes(String(value).toLowerCase());
}

function parseNumber(value, defaultValue) {
  const parsed = parseInt(value, 10);
  return Number.isNaN(parsed) ? defaultValue : parsed;
}

function resolveDialect(url, explicitDialect) {
  if (explicitDialect) {
    return explicitDialect;
  }
  if (!url) {
    return DEFAULT_DIALECT;
  }
  if (url.startsWith('postgres')) {
    return 'postgres';
  }
  if (url.startsWith('sqlite')) {
    return 'sqlite';
  }
  return DEFAULT_DIALECT;
}

function resolveSqliteStorage(databaseUrl) {
  if (!databaseUrl) {
    return DEFAULT_SQLITE_FILENAME;
  }

  const normalized = databaseUrl.replace(/^sqlite:\/\//, '').replace(/^sqlite:/, '');
  if (!normalized || normalized === ':memory:') {
    return normalized || ':memory:';
  }

  if (path.isAbsolute(normalized)) {
    return normalized;
  }

  return path.resolve(process.cwd(), normalized);
}

function getDatabaseConfig() {
  const databaseUrl = process.env.DATABASE_URL;
  const dialect = resolveDialect(databaseUrl, process.env.DB_DIALECT);
  const logging = parseBoolean(process.env.DB_LOGGING) ? console.log : false;
  const pool = {
    max: parseNumber(process.env.DB_POOL_MAX, 5),
    min: parseNumber(process.env.DB_POOL_MIN, 0),
    idle: parseNumber(process.env.DB_POOL_IDLE, 10000),
    acquire: parseNumber(process.env.DB_POOL_ACQUIRE, 60000)
  };

  if (dialect === 'sqlite') {
    const storage = resolveSqliteStorage(databaseUrl || process.env.DB_STORAGE);
    return {
      url: undefined,
      dialect,
      storage: storage || DEFAULT_SQLITE_FILENAME,
      logging,
      pool
    };
  }

  return {
    url: databaseUrl,
    dialect,
    logging,
    pool
  };
}

module.exports = {
  getDatabaseConfig
};
