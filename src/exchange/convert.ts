import type { Texts } from '@/i18n/language';

import type { ExchangeRate } from './types';

export const DENAR = 'MKD';

export const denarRate = (t: Texts): ExchangeRate => ({
  code: DENAR,
  name: t.denarName,
  country: null,
  units: 1,
  middleRate: 1,
});

export const toDenars = (amount: number, rate: ExchangeRate): number =>
  (amount * rate.middleRate) / rate.units;

export const fromDenars = (denars: number, rate: ExchangeRate): number =>
  (denars * rate.units) / rate.middleRate;

export const convert = (amount: number, from: ExchangeRate, to: ExchangeRate): number =>
  fromDenars(toDenars(amount, from), to);
