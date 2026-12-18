import AsyncStorage from '@react-native-async-storage/async-storage';

import { en } from '@/i18n/en';
import { changeLanguage, getLanguage, getTexts, restoreLanguage } from '@/i18n/language';
import { mk } from '@/i18n/mk';
import { sq } from '@/i18n/sq';

jest.mock('@react-native-async-storage/async-storage', () =>
  jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

const CYRILLIC = /[Ѐ-ӿ]/;
const keptInCyrillic = ['languageNames', 'totalCostRate', 'totalCostRateSort', 'sortLowestTotalCost'];

describe('translations', () => {
  it('have the same keys and no empty texts', () => {
    expect(Object.keys(en)).toEqual(Object.keys(mk));
    expect(Object.keys(sq)).toEqual(Object.keys(mk));
    for (const text of [...Object.values(mk), ...Object.values(en), ...Object.values(sq)]) {
      expect(text).not.toBe('');
    }
  });

  it('leave no Macedonian text in English except the published abbreviation', () => {
    for (const [key, text] of Object.entries(en)) {
      const shown = typeof text === 'function' ? String(text) : JSON.stringify(text);
      expect([key, CYRILLIC.test(shown)]).toEqual([key, keptInCyrillic.includes(key)]);
    }
  });

  it('use the right plural for months', () => {
    expect([1, 2, 11, 21].map(mk.months)).toEqual(['1 месец', '2 месеци', '11 месеци', '21 месец']);
    expect([1, 2, 11, 21].map(en.months)).toEqual(['1 month', '2 months', '11 months', '21 months']);
    expect([1, 2].map(sq.months)).toEqual(['1 muaj', '2 muaj']);
  });
});

describe('language choice', () => {
  beforeEach(() => AsyncStorage.clear());

  it('starts in Macedonian', async () => {
    await restoreLanguage();
    expect(getLanguage()).toBe('mk');
  });

  it('is kept on the device', async () => {
    await changeLanguage('en');
    expect(getTexts()).toBe(en);
    await restoreLanguage();
    expect(getLanguage()).toBe('en');
  });

  it('ignores an unknown stored value', async () => {
    await AsyncStorage.setItem('sporedi.language.v1', 'xx');
    await restoreLanguage();
    expect(getLanguage()).toBe('mk');
  });
});
