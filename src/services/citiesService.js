const axios = require('axios');
const NodeCache = require('node-cache');
const wikiCache = new NodeCache({ stdTTL: 60 * 60 }); // 1 hour TTL

const POLLUTION_API = 'https://be-recruitment-task.onrender.com/cities';
const WIKI_API = 'https://en.wikipedia.org/api/rest_v1/page/summary/';

const AUTH = {
  username: 'testuser',
  password: 'testpass',
};

function isLikelyCity(entry) {
  // Basic checks: has name, country, pollution index, and name looks like a city
  if (!entry || typeof entry !== 'object') return false;
  if (!entry.name || typeof entry.name !== 'string') return false;
  if (!entry.country || typeof entry.country !== 'string') return false;
  if (!entry.pollutionIndex || typeof entry.pollutionIndex !== 'number') return false;
  // Name should not contain numbers or special chars, not too short/long
  if (!/^[A-Za-z .'-]{2,50}$/.test(entry.name)) return false;
  // Country should be a valid string
  if (entry.name.toLowerCase().includes('test') || entry.name.length < 2) return false;
  return true;
}

async function fetchWikiDescription(cityName) {
  const cached = wikiCache.get(cityName);
  if (cached) return cached;
  try {
    const url = WIKI_API + encodeURIComponent(cityName);
    const { data } = await axios.get(url);
    const desc = data.extract || '';
    wikiCache.set(cityName, desc);
    return desc;
  } catch {
    wikiCache.set(cityName, '');
    return '';
  }
}

async function getCities() {
  const { data } = await axios.get(POLLUTION_API, { auth: AUTH });
  const validCities = Array.isArray(data)
    ? data.filter(isLikelyCity)
    : [];
  const enriched = await Promise.all(
    validCities.map(async (city) => ({
      name: city.name,
      country: city.country,
      pollutionIndex: city.pollutionIndex,
      description: await fetchWikiDescription(city.name),
    }))
  );
  return enriched;
}

module.exports = { getCities };
