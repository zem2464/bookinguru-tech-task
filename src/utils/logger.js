// Simple logger utility for consistent logging
const levels = ['info', 'warn', 'error', 'debug'];

function log(level, ...args) {
  if (!levels.includes(level)) level = 'info';
  const ts = new Date().toISOString();
  // eslint-disable-next-line no-console
  console.log(`[${ts}] [${level.toUpperCase()}]`, ...args);
}

module.exports = {
  info: (...args) => log('info', ...args),
  warn: (...args) => log('warn', ...args),
  error: (...args) => log('error', ...args),
  debug: (...args) => log('debug', ...args),
};
