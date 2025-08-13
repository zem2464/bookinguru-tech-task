// Utility functions for city name normalization and validation

/**
 * Converts a string to Title Case (first letter capital, rest lowercase for each word)
 * @param {string} str
 * @returns {string}
 */
function toTitleCase(str) {
  return str
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

/**
 * Checks if a city name is likely valid based on business rules
 * @param {string} name
 * @returns {boolean}
 */
function isValidCityName(name) {
  if (!name || typeof name !== 'string') return false;
  const trimmed = name.trim();
  const lower = trimmed.toLowerCase();
  const banned = [
    'plant', 'zone', 'monitoring', 'station', 'unknown', 'plaza', 'area', 'power', 'test', 'mayor'
  ];
  if (banned.some((w) => lower.includes(w))) return false;
  if (/\d/.test(trimmed)) return false;
  if (trimmed.length < 2 || trimmed.length > 50) return false;
  if (!/^[A-Za-z .'-]+$/.test(trimmed)) return false;
  if (trimmed.split(/\s+/).length > 2) return false;
  return true;
}

module.exports = {
  toTitleCase,
  isValidCityName,
};
