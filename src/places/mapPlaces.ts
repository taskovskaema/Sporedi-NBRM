import { ApiError, isRecord, toNumber, toText, type RawRecord } from '@/api/parse';

import type { Place } from './types';

function mapAddress(tags: RawRecord): string | null {
  const street = [toText(tags['addr:street']), toText(tags['addr:housenumber'])]
    .filter((part) => part !== null)
    .join(' ');
  const parts = [street, toText(tags['addr:city']) ?? ''].filter((part) => part !== '');
  return parts.length > 0 ? parts.join(', ') : null;
}

function mapElement(raw: RawRecord): Place | null {
  const tags = isRecord(raw.tags) ? raw.tags : {};
  const center = isRecord(raw.center) ? raw.center : raw;
  const latitude = toNumber(center.lat);
  const longitude = toNumber(center.lon);
  const kind = tags.amenity;
  if (latitude === null || longitude === null || (kind !== 'atm' && kind !== 'bank')) {
    return null;
  }
  return {
    id: `${String(raw.type)}/${String(raw.id)}`,
    kind,
    latitude,
    longitude,
    name: toText(tags.name),
    brand: toText(tags.brand),
    operator: toText(tags.operator),
    address: mapAddress(tags),
  };
}

export function mapPlaces(payload: unknown): Place[] {
  if (!isRecord(payload) || !Array.isArray(payload.elements)) {
    throw new ApiError('The map service did not return a list');
  }
  const places = payload.elements.filter(isRecord).map(mapElement);
  const known = places.filter((place) => place !== null);
  if (known.length === 0) {
    throw new ApiError('The map service returned no places');
  }
  return known;
}
