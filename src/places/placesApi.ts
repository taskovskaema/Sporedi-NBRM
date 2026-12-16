import { requestJson } from '@/api/http';

import { mapPlaces } from './mapPlaces';
import type { Place } from './types';

const OVERPASS_URL = 'https://overpass-api.de/api/interpreter';
const CLIENT_NAME = 'BankLocatorApp/1.0';
const REQUEST_TIMEOUT_MS = 90000;
const QUERY = `[out:json][timeout:60];
area["ISO3166-1"="MK"][admin_level=2]->.country;
(
  nwr["amenity"="atm"](area.country);
  nwr["amenity"="bank"](area.country);
);
out center tags;`;

export async function fetchPlaces(): Promise<Place[]> {
  const payload = await requestJson(
    OVERPASS_URL,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'User-Agent': CLIENT_NAME,
      },
      body: `data=${encodeURIComponent(QUERY)}`,
    },
    REQUEST_TIMEOUT_MS,
  );
  return mapPlaces(payload);
}
