# Rainy London

Is it raining in London right now? Probably not.

A live answer, plus a year of real rainfall data comparing London with Lake Maggiore and cities around the world. Search any city to add it to the comparison; added cities are kept in the URL (`?add=<geonames ids>`) so a comparison can be shared.

The site is in English at `/` and in Italian at `/it/`. `/how-often-does-it-rain-in-london/` and `/it/quanto-piove-a-londra/` answer that question in plain HTML, without JavaScript.

## Develop

```sh
npm install
npm run dev
```

`npm test` runs the unit tests (Vitest); `npm run build` type-checks and outputs a static site to `dist/`. Netlify runs both.

Each page has its own `index.html`, with its text written in it. Text that depends on live data is in `src/i18n/`, one file per language, chosen by the page's `lang`. The `{{tokens}}` in the pages are filled at build time from `src/data/climate.json` (`src/prerender.ts`), and the tests check that the claims made around them still hold.

The share images (`public/og*.png`) are drawn from the same data by `npm run og`, which needs Chrome; set `CHROME_PATH` if it isn't in the usual place.

Deployed on Netlify at https://rainylondon.sirlisko.com. The "near you" card comes from a Netlify Edge Function (`netlify/edge-functions/geo.ts`) using Netlify's IP geolocation; it only works under `netlify dev` or when deployed, and the page simply skips that card elsewhere.

## Data

All weather data comes from [Open-Meteo](https://open-meteo.com/) (CC BY 4.0), no API key needed:

- current conditions from the Forecast API
- the last 365 days of daily precipitation from the Historical Weather API (ERA5, which lags about 5 days behind)
- 1996–2025 yearly averages for ten cities, and monthly ones for London, from the same API. These never change, so they're stored in `src/data/climate.json` rather than fetched by visitors; a GitHub Action (`.github/workflows/climate.yml`) regenerates it every 10 January and opens a PR, or run `npm run climate` by hand. It waits out Open-Meteo's rate limits, since multi-year requests count as many calls
- city search from the Geocoding API

A "dry day" is a day with less than 1 mm of precipitation, the flip side of the usual meteorological "rain day" definition.
