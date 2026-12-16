import { mapBanks } from '@/api/mappers';
import {
  assignBanks,
  emptyPlaceFilters,
  filterPlaces,
  listBankNames,
  OTHER_BANK,
} from '@/places/directory';
import { clusterPlaces, distanceKm, regionAround, sortByDistance } from '@/places/geo';
import { mapPlaces } from '@/places/mapPlaces';
import { createBankMatcher } from '@/places/matchBank';
import type { Place } from '@/places/types';

import bankFixture from './fixtures/bank.json';
import overpassFixture from './fixtures/overpass.json';

const banks = mapBanks(bankFixture);
const places = mapPlaces(overpassFixture);
const match = createBankMatcher(banks);

const findByTag = (tag: 'name' | 'operator', value: string) =>
  places.find((place) => place[tag] === value) as Place;

describe('OpenStreetMap mapper', () => {
  it('keeps every element with coordinates', () => {
    expect(places).toHaveLength(overpassFixture.elements.length);
    for (const { latitude, longitude, kind } of places) {
      expect(Number.isFinite(latitude) && Number.isFinite(longitude)).toBe(true);
      expect(['atm', 'bank']).toContain(kind);
    }
  });

  it('rejects empty and broken answers', () => {
    expect(() => mapPlaces({ elements: [] })).toThrow();
    expect(() => mapPlaces([])).toThrow();
  });
});

describe('bank matching on real map names', () => {
  it.each([
    ['name', 'Stopanska Banka', 'Стопанска Банка АД Скопје'],
    ['name', 'Komercijalna banka', 'Комерцијална Банка АД Скопје'],
    ['name', 'НЛБ Тутунска Банка', 'НЛБ банка АД Скопје'],
    ['name', 'Sparkasse', 'Шпаркасе банка АД Скопје'],
    ['name', 'Uni banka', 'Универзална инвестициона банка АД Скопје'],
    ['name', 'Silk Road Bank', 'Силк Роуд Банка АД Скопје'],
    ['name', 'ProCredit Bank', 'ПроKредит банка АД Скопје'],
    ['operator', 'Халк Банка', 'Халкбанк АД Скопје'],
    ['operator', 'ТТК банка', 'ТТК Банка АД Скопје'],
  ] as const)('%s "%s" belongs to %s', (tag, value, expected) => {
    expect(match(findByTag(tag, value))).toBe(expected);
  });

  it.each([
    ['name', 'Стопанска банка Битола'],
    ['name', 'Western Union'],
    ['name', 'Охридска Банка'],
    ['name', 'Народна банка на Република Северна Македонија'],
    ['name', 'ATM NLB + HALK'],
  ] as const)('%s "%s" stays unassigned', (tag, value) => {
    expect(match(findByTag(tag, value))).toBeNull();
  });
});

describe('filters', () => {
  const assigned = assignBanks(places, banks);

  it('lists unassigned places last', () => {
    expect(listBankNames(assigned).at(-1)).toBe(OTHER_BANK);
  });

  it('filters by kind and bank', () => {
    const bankName = 'Халкбанк АД Скопје';
    const result = filterPlaces(assigned, { kind: 'atm', banks: [bankName] });
    expect(result.length).toBeGreaterThan(0);
    expect(result.every((place) => place.kind === 'atm' && place.bankName === bankName)).toBe(true);
    expect(filterPlaces(assigned, emptyPlaceFilters)).toHaveLength(places.length);
  });
});

describe('geometry', () => {
  it('measures one degree of latitude', () => {
    const origin = { latitude: 0, longitude: 0 };
    expect(distanceKm(origin, { latitude: 1, longitude: 0 })).toBeCloseTo(111.19, 2);
    expect(distanceKm(origin, origin)).toBe(0);
  });

  it('sorts from the nearest place', () => {
    const [origin] = places;
    const distances = sortByDistance(places, origin!).map((place) => distanceKm(origin!, place));
    expect(distances[0]).toBe(0);
    expect(distances).toEqual([...distances].sort((first, second) => first - second));
  });

  it('keeps every visible place in exactly one cluster', () => {
    const region = regionAround(places)!;
    const clusters = clusterPlaces(places, region);
    expect(clusters.length).toBeLessThan(60);
    expect(clusters.flatMap((cluster) => cluster.places)).toHaveLength(places.length);
    expect(regionAround([])).toBeNull();
  });
});
