const axios = require("axios");
const NodeCache = require("node-cache");
const config = require("../config");
const logger = require("../utils/logger");
const wikiCache = new NodeCache({ stdTTL: 60 * 60 }); // 1 hour TTL

const POLLUTION_API = config.POLLUTION_API;
const WIKI_API = config.WIKI_API;

const { getValidToken } = require("./authService");
const { toTitleCase, isValidCityName } = require("../utils/cityUtils");

function isLikelyCity(entry) {
  if (!entry || typeof entry !== "object") return false;
  if (typeof entry.pollution !== "number") return false;
  return isValidCityName(entry.name);
}

async function fetchWikiDescription(cityName) {
  logger.info(
    `[citiesService] Fetching Wikipedia description for: ${cityName}`
  );
  const cached = wikiCache.get(cityName);
  if (cached) {
    logger.info(`[citiesService] Cache hit for Wikipedia: ${cityName}`);
    return cached;
  }
  try {
    const url = WIKI_API + encodeURIComponent(cityName);
    const { data } = await axios.get(url);
    const desc = data.extract || "";
    wikiCache.set(cityName, desc);
    logger.info(
      `[citiesService] Fetched and cached Wikipedia description for: ${cityName}`
    );
    return desc;
  } catch (err) {
    logger.error(
      `[citiesService] Failed to fetch Wikipedia for ${cityName}:`,
      err.message
    );
    wikiCache.set(cityName, "");
    return "";
  }
}

async function getCities({ country = "DE", page = 1, limit = 10 } = {}) {
  logger.info(
    `[citiesService] Getting cities for country=${country}, page=${page}, limit=${limit}`
  );
  const token = await getValidToken();
  logger.info("[citiesService] Obtained valid token");

  let currentPage = 1;
  let totalPages = 1;
  const uniqueNames = new Set();
  const validCities = [];
  let fetched = 0;

  // Always start from page 1 and collect all valid, unique cities
  while (currentPage <= totalPages) {
    let resp;
    logger.info(`[citiesService] Requesting pollution API: page=${currentPage}, limit=${limit}`);
    try {
      resp = await axios.get(POLLUTION_API, {
        params: { country, page: currentPage, limit },
        headers: { Authorization: `Bearer ${token}` },
      });
      logger.info(
        `[citiesService] Fetched pollution data from API page ${currentPage}`
      );
    } catch (err) {
      logger.error(
        `[citiesService] Failed to fetch pollution data:`,
        err.message
      );
      break;
    }
    const data = resp.data && resp.data.results ? resp.data.results : [];
    totalPages =
      resp.data && resp.data.meta && resp.data.meta.totalPages
        ? resp.data.meta.totalPages
        : currentPage;
    logger.info(
      `[citiesService] Fetched ${data.length} records from pollution API`,
      data
    );
    for (const city of data) {
      if (!isLikelyCity(city)) continue;
      const normalizedName = toTitleCase(city.name.trim());
      const nameKey = normalizedName.toLowerCase();
      if (uniqueNames.has(nameKey)) continue; // skip duplicates
      uniqueNames.add(nameKey);
      validCities.push({ ...city, normalizedName });
    }
    currentPage++;
    fetched += data.length;
    if (data.length === 0) break; // no more data
  }

  logger.info(
    `[citiesService] Filtered to ${validCities.length} unique valid cities`
  );
  // Now paginate the filtered, normalized, unique cities
  const startIdx = (page - 1) * limit;
  const endIdx = startIdx + limit;
  let pagedCities = validCities.slice(startIdx, endIdx);

  let enriched = await Promise.all(
    pagedCities.map(async (city) => {
      return {
        name: city.normalizedName,
        country,
        pollutionIndex: city.pollution,
        description: await fetchWikiDescription(city.normalizedName),
      };
    })
  );
  // Remove cities with empty description
  enriched = enriched.filter(city => city.description && city.description.trim().length > 0);
  logger.info(`[citiesService] Enriched cities with Wikipedia descriptions and filtered out those without description`);
  // hasNextPage is true if there are more filtered cities after this page
  const hasNextPage = endIdx < validCities.length;
  return {
    meta: {
      page,
      hasNextPage,
      returned: enriched.length,
    },
    results: enriched,
  };
}

module.exports = { getCities };
