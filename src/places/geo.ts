import type { Coordinates, Place } from './types';

export type Region = Coordinates & { latitudeDelta: number; longitudeDelta: number };

export type PlaceCluster<Item extends Place = Place> = Coordinates & {
  id: string;
  places: Item[];
};

const EARTH_RADIUS_KM = 6371;
const CLUSTER_COLUMNS = 6;
const REGION_MARGIN = 1.2;
const MIN_REGION_DELTA = 0.01;

const toRadians = (degrees: number) => (degrees * Math.PI) / 180;

export function distanceKm(from: Coordinates, to: Coordinates): number {
  const latitudeHalf = toRadians(to.latitude - from.latitude) / 2;
  const longitudeHalf = toRadians(to.longitude - from.longitude) / 2;
  const chord =
    Math.sin(latitudeHalf) ** 2 +
    Math.cos(toRadians(from.latitude)) *
      Math.cos(toRadians(to.latitude)) *
      Math.sin(longitudeHalf) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(chord));
}

export const sortByDistance = <Item extends Coordinates>(
  places: readonly Item[],
  origin: Coordinates,
): Item[] =>
  [...places].sort((first, second) => distanceKm(origin, first) - distanceKm(origin, second));

export function regionAround(points: readonly Coordinates[]): Region | null {
  if (points.length === 0) {
    return null;
  }
  const latitudes = points.map(({ latitude }) => latitude);
  const longitudes = points.map(({ longitude }) => longitude);
  const south = Math.min(...latitudes);
  const north = Math.max(...latitudes);
  const west = Math.min(...longitudes);
  const east = Math.max(...longitudes);
  return {
    latitude: (south + north) / 2,
    longitude: (west + east) / 2,
    latitudeDelta: Math.max((north - south) * REGION_MARGIN, MIN_REGION_DELTA),
    longitudeDelta: Math.max((east - west) * REGION_MARGIN, MIN_REGION_DELTA),
  };
}

function isVisible({ latitude, longitude }: Coordinates, region: Region): boolean {
  return (
    Math.abs(latitude - region.latitude) <= region.latitudeDelta &&
    Math.abs(longitude - region.longitude) <= region.longitudeDelta
  );
}

const average = (values: readonly number[]) =>
  values.reduce((sum, value) => sum + value, 0) / values.length;

export function clusterPlaces<Item extends Place>(
  places: readonly Item[],
  region: Region,
): PlaceCluster<Item>[] {
  const cell = region.longitudeDelta / CLUSTER_COLUMNS;
  const groups = new Map<string, Item[]>();
  for (const place of places) {
    if (!isVisible(place, region)) {
      continue;
    }
    const key = `${Math.floor(place.latitude / cell)}:${Math.floor(place.longitude / cell)}`;
    const group = groups.get(key);
    if (group) {
      group.push(place);
    } else {
      groups.set(key, [place]);
    }
  }
  return [...groups.values()].map((group) => ({
    id: `${group[0]?.id}-${group.length}`,
    latitude: average(group.map(({ latitude }) => latitude)),
    longitude: average(group.map(({ longitude }) => longitude)),
    places: group,
  }));
}
