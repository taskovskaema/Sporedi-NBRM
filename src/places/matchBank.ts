import type { Bank } from '@/api/types';

import { toWords } from './transliterate';
import type { Place } from './types';

type BankKeys = { name: string; city: string | null; keys: string[][]; compactName: string };

const LEGAL_WORDS = ['ad', 'doo', 'dooel', 'shtedilnika'];
const MIN_FUZZY_LENGTH = 7;

const withoutBank = (word: string) => word.replace(/bank(a|s)?$/, '');

const meaningfulWords = (text: string, ignored: readonly string[]) =>
  toWords(text)
    .filter((word) => !LEGAL_WORDS.includes(word) && !ignored.includes(word))
    .map(withoutBank)
    .filter((word) => word !== '');

const domainName = (url: string | null): string | null =>
  url?.match(/^https?:\/\/(?:www\.)?([^./]+)\./i)?.[1] ?? null;

function cityOf(name: string): string | null {
  return toWords(name).at(-1) ?? null;
}

function buildKeys(banks: readonly Bank[]): BankKeys[] {
  const cities = banks.map(({ name }) => cityOf(name)).filter((city) => city !== null);
  return banks.map((bank) => {
    const sources = [bank.name, bank.shortName, domainName(bank.websiteUrl) ?? ''];
    const keys = sources
      .map((source) => meaningfulWords(source, cities))
      .filter((words) => words.join('').length > 1);
    const compactName = toWords(bank.name)
      .filter((word) => !LEGAL_WORDS.includes(word) && !cities.includes(word))
      .join('');
    return { name: bank.name, city: cityOf(bank.name), keys, compactName };
  });
}

function differsByOneLetter(first: string, second: string): boolean {
  if (Math.abs(first.length - second.length) > 1) {
    return false;
  }
  let start = 0;
  while (start < first.length && first[start] === second[start]) {
    start += 1;
  }
  let end = 0;
  while (
    end < Math.min(first.length, second.length) - start &&
    first[first.length - 1 - end] === second[second.length - 1 - end]
  ) {
    end += 1;
  }
  return Math.max(first.length, second.length) - start - end <= 1;
}

function containsKey(words: readonly string[], key: readonly string[]): boolean {
  const target = key.join('');
  return words.some((_, index) => {
    const part = words.slice(index, index + key.length).join('');
    return (
      part === target || (target.length >= MIN_FUZZY_LENGTH && differsByOneLetter(part, target))
    );
  });
}

export function createBankMatcher(banks: readonly Bank[]) {
  const directory = buildKeys(banks);
  const cities = directory.map(({ city }) => city).filter((city) => city !== null);

  const matchText = (text: string | null): string | null => {
    if (text === null) {
      return null;
    }
    const allWords = toWords(text);
    const mentionedCity = allWords.find((word) => cities.includes(word));
    const words = meaningfulWords(text, cities);
    const matches = directory.filter(
      ({ keys, city, compactName }) =>
        (mentionedCity === undefined || mentionedCity === city) &&
        (allWords.join('') === compactName || keys.some((key) => containsKey(words, key))),
    );
    return matches.length === 1 ? (matches[0]?.name ?? null) : null;
  };

  return ({ brand, operator, name }: Place): string | null => {
    const mentionsOtherCity = [brand, operator, name].some((text) => {
      const matched = matchText(text);
      return text !== null && matched === null && cities.some((city) => toWords(text).includes(city));
    });
    return mentionsOtherCity ? null : (matchText(brand) ?? matchText(operator) ?? matchText(name));
  };
}
