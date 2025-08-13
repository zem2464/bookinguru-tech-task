const axios = require('axios');
const NodeCache = require('node-cache');
const config = require('../config');
const logger = require('../utils/logger');

const AUTH_API = config.AUTH_API;
const REFRESH_API = config.REFRESH_API;
const TOKEN_CACHE_KEY = config.TOKEN_CACHE_KEY;
const REFRESH_CACHE_KEY = config.REFRESH_CACHE_KEY;
const EXPIRE_CACHE_KEY = config.EXPIRE_CACHE_KEY;

const tokenCache = new NodeCache();

const credentials = {
  username: config.AUTH_USERNAME,
  password: config.AUTH_PASSWORD,
};

async function loginAndStoreToken() {
  logger.info('[authService] Logging in to get new auth token');
  try {
    const { data } = await axios.post(AUTH_API, credentials);
    tokenCache.set(TOKEN_CACHE_KEY, data.token, data.expiresIn - 10); // buffer before expiry
    tokenCache.set(REFRESH_CACHE_KEY, data.refreshToken);
    tokenCache.set(EXPIRE_CACHE_KEY, Date.now() + (data.expiresIn * 1000));
    logger.info('[authService] Stored new auth token and refresh token');
    return data.token;
  } catch (err) {
    logger.error('[authService] Failed to login and get token:', err.message);
    throw new Error('Failed to login and get token');
  }
}

async function getValidToken() {
  let token = tokenCache.get(TOKEN_CACHE_KEY);
  if (token) {
    logger.info('[authService] Using cached auth token');
    return token;
  }
  // Try refresh
  const refreshToken = tokenCache.get(REFRESH_CACHE_KEY);
  if (refreshToken) {
    logger.info('[authService] Attempting to refresh token');
    try {
      const { data } = await axios.post(REFRESH_API, { refreshToken });
      tokenCache.set(TOKEN_CACHE_KEY, data.token, data.expiresIn - 10);
      tokenCache.set(EXPIRE_CACHE_KEY, Date.now() + (data.expiresIn * 1000));
      logger.info('[authService] Refreshed and stored new auth token');
      return data.token;
    } catch (err) {
      logger.error('[authService] Failed to refresh token:', err.message);
      // fallback to login
    }
  }
  // Fallback: login again
  return loginAndStoreToken();
}

module.exports = {
  loginAndStoreToken,
  getValidToken,
};
