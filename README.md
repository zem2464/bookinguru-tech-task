# How Cities Are Chosen

To decide if a record is a real city, the service checks:
- The record must have a name (as a string) and a numeric pollution value.
- The name should look like a city: 2–50 characters, only letters, spaces, hyphens, apostrophes, or dots. Names with numbers or words like "plant", "zone", "monitoring", etc. are ignored. We also skip names with more than two words.
- The city must have a short description from Wikipedia. If we can't find one, we leave it out.
- If the same city name appears more than once (case-insensitive), we only keep one.

# Notes and Trade-offs

- The city check is based on patterns and keywords, so it might miss some real cities or let through a few odd ones.
- If Wikipedia doesn't have a description or is rate-limited, some cities won't show up.
- Pagination is done after filtering and normalizing, so page numbers always match the cleaned-up list, not the raw API data.
- To get the right results for any page, the service fetches and filters all available data from the pollution API. This could be slow if the dataset is huge.
- If the mock API changes or adds new types of bad data, the filters may need to be updated.

## Project Structure
- `src/index.js` — Entry point
- `src/routes/cities.js` — Route handler
- `src/services/citiesService.js` — Data fetching, filtering, enrichment
