// Loads .env once and fails fast when a required key is missing.
require('dotenv').config({ quiet: true });

const nodeEnv = process.env.NODE_ENV || 'development';
const hasDatabaseUrl = Boolean(process.env.DATABASE_URL);
const requiredDatabaseKeys = hasDatabaseUrl
  ? []
  : ['DB_HOST', 'DB_PORT', 'DB_NAME', 'DB_USER', 'DB_PASSWORD'];
const REQUIRED = [
  ...requiredDatabaseKeys,
  'HUB_API_KEY',
  'JWT_SECRET',
  'CORS_ORIGINS',
];
const missing = REQUIRED.filter((key) => !process.env[key]);

if (missing.length > 0) {
  throw new Error(
    `Missing required .env keys: ${missing.join(', ')}. ` +
      'Copy .env.example to .env and fill in your own values.'
  );
}

function forEnvironment(name) {
  if (nodeEnv === 'test' && !name.endsWith('_test')) return `${name}_test`;
  return name;
}

function databaseSettings() {
  if (hasDatabaseUrl) {
    let url;
    try {
      url = new URL(process.env.DATABASE_URL);
    } catch (error) {
      throw new Error(`DATABASE_URL is invalid: ${error.message}`);
    }
    if (!['postgres:', 'postgresql:'].includes(url.protocol)) {
      throw new Error('DATABASE_URL must use the postgres or postgresql protocol.');
    }
    const name = decodeURIComponent(url.pathname.replace(/^\/+/, ''));
    if (!name) throw new Error('DATABASE_URL must include a database name.');
    return {
      host: url.hostname,
      port: Number(url.port) || 5432,
      name: forEnvironment(name),
      user: decodeURIComponent(url.username),
      password: decodeURIComponent(url.password),
      ssl: process.env.DB_SSL === 'true',
    };
  }

  return {
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    name: forEnvironment(process.env.DB_NAME),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    ssl: process.env.DB_SSL === 'true',
  };
}

module.exports = {
  nodeEnv,
  port: Number(process.env.PORT) || 3001,
  hubApiKey: process.env.HUB_API_KEY,
  jwt: {
    secret: process.env.JWT_SECRET,
    expiresIn: process.env.JWT_EXPIRES_IN || '1h',
  },
  bcryptRounds: Number(process.env.BCRYPT_ROUNDS) || 10,
  corsOrigins: process.env.CORS_ORIGINS.split(',').map((origin) => origin.trim()).filter(Boolean),
  db: databaseSettings(),
};
