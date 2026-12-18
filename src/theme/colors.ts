import { Appearance } from 'react-native';

const light = {
  navy: '#0D3D73',
  navyDeep: '#012452',
  navyAlt: '#04387B',
  text: '#1A2342',
  muted: '#4A5876',
  gold: '#D1AC66',
  goldOlive: '#AEA35F',
  link: '#1E6EDF',
  bgLight: '#F0F4FA',
  border: '#EBEFF5',
  line: '#DCE3ED',
  white: '#FFFFFF',
  surface: '#FFFFFF',
  primary: '#0D3D73',
  primaryDeep: '#012452',
  onPrimarySoft: '#F0F4FA',
  onGold: '#012452',
  cream: '#F7F1E3',
  page: '#EDF1F7',
  creamLine: '#DBD5C8',
};

export type Palette = Readonly<Record<keyof typeof light, string>>;
export type ColorName = keyof Palette;
export type Scheme = 'light' | 'dark';

const dark: Palette = {
  navy: '#A9C8EE',
  navyDeep: '#E3ECF8',
  navyAlt: '#8DB4E6',
  text: '#E4E9F2',
  muted: '#A7B3C7',
  gold: '#D1AC66',
  goldOlive: '#C3B873',
  link: '#86B6FF',
  bgLight: '#17243A',
  border: '#26354D',
  line: '#2C3D58',
  white: '#FFFFFF',
  surface: '#0D1626',
  primary: '#2D69AE',
  primaryDeep: '#0E2C52',
  onPrimarySoft: '#F0F4FA',
  onGold: '#012452',
  cream: '#2A2418',
  page: '#08101D',
  creamLine: '#4A402C',
};

const palettes: Readonly<Record<Scheme, Palette>> = { light, dark };

let scheme: Scheme = Appearance.getColorScheme() === 'dark' ? 'dark' : 'light';
let version = 0;

export const getScheme = (): Scheme => scheme;
export const getThemeVersion = (): number => version;

export function setScheme(next: Scheme): boolean {
  if (next === scheme) {
    return false;
  }
  scheme = next;
  version += 1;
  return true;
}

export const colors: Palette = new Proxy({} as Palette, {
  get: (_target, key) => palettes[scheme][key as ColorName],
  has: (_target, key) => key in light,
  ownKeys: () => Reflect.ownKeys(light),
  getOwnPropertyDescriptor: (_target, key) =>
    key in light
      ? { enumerable: true, configurable: true, value: palettes[scheme][key as ColorName] }
      : undefined,
});

export function themed<T extends object>(factory: () => T): T {
  let cached: T | null = null;
  let cachedVersion = -1;
  const current = (): T => {
    if (cached === null || cachedVersion !== version) {
      cached = factory();
      cachedVersion = version;
    }
    return cached;
  };
  return new Proxy({} as T, {
    get: (_target, key) => current()[key as keyof T],
    has: (_target, key) => key in current(),
    ownKeys: () => Reflect.ownKeys(current()),
    getOwnPropertyDescriptor: (_target, key) => Reflect.getOwnPropertyDescriptor(current(), key),
  });
}
