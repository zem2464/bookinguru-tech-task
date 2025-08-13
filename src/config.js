require('dotenv').config();

function getEnv(key, required = true) {
  const value = process.env[key];
  if (required && (value === undefined || value === '')) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
}

module.exports = {
  POLLUTION_API: getEnv('POLLUTION_API'),
  WIKI_API: getEnv('WIKI_API'),
  AUTH_API: getEnv('AUTH_API'),
  REFRESH_API: getEnv('REFRESH_API'),
  AUTH_USERNAME: getEnv('AUTH_USERNAME'),
  AUTH_PASSWORD: getEnv('AUTH_PASSWORD'),
  TOKEN_CACHE_KEY: getEnv('TOKEN_CACHE_KEY'),
  REFRESH_CACHE_KEY: getEnv('REFRESH_CACHE_KEY'),
  EXPIRE_CACHE_KEY: getEnv('EXPIRE_CACHE_KEY'),
};
