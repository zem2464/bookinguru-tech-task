# Backend Recruitment Task

## Overview
This service exposes a single endpoint: `GET /cities`, which returns a list of the most polluted cities by country, enriched with Wikipedia descriptions. Data is fetched from a mock API, filtered for valid cities, and descriptions are cached to avoid Wikipedia API rate limits.

## How to Run

1. Install dependencies:
   ```sh
   npm install
   ```
2. Start the server:
   ```sh
   npm start
   ```
   The server will run on http://localhost:3000

## Endpoint
- `GET /cities` — Returns a JSON array of polluted cities with country, pollution index, and a Wikipedia description.

## How do you determine whether something is a city?
- The service checks for:
  - Presence of `name`, `country`, and `pollutionIndex` fields.
  - `name` must be a string, 2-50 characters, and not contain numbers or special characters.
  - Filters out entries with suspicious names (e.g., containing 'test').

## Limitations & Assumptions
- City validation is heuristic and may not catch all edge cases.
- Wikipedia descriptions are cached in memory for 1 hour to avoid rate limits.
- The mock API and Wikipedia API may have rate limits or downtime.

## Credentials for Mock API
- Username: `testuser`
- Password: `testpass`

## Project Structure
- `src/index.js` — Entry point
- `src/routes/cities.js` — Route handler
- `src/services/citiesService.js` — Data fetching, filtering, enrichment
