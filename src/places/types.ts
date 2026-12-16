export type PlaceKind = 'atm' | 'bank';

export type Coordinates = { latitude: number; longitude: number };

export type Place = Coordinates & {
  id: string;
  kind: PlaceKind;
  name: string | null;
  brand: string | null;
  operator: string | null;
  address: string | null;
};
