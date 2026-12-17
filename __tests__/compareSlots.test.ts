import { mapDeposits, mapLoans } from '@/api/mappers';
import type { Offer } from '@/api/types';
import { categoriesFor, countByBank, matchesCategory } from '@/compare/categories';
import { differs } from '@/compare/compareRows';
import {
  fillSlot,
  MAX_COMPARED,
  slotConflict,
  slotCount,
  toComparedOffer,
} from '@/compare/selection';
import { mk } from '@/i18n/mk';
import { isSaved, parseSaved, savedBankName, savedOfKind, toggleSaved } from '@/saved/saved';

import depositFixture from './fixtures/deposit.json';
import loanFixture from './fixtures/loan.json';

const loans = mapLoans(loanFixture);
const deposits = mapDeposits(depositFixture);

const offer = <Item extends Offer>(items: readonly Item[], index: number): Item => {
  const item = items[index];
  if (!item) throw new Error(`fixture has no item ${index}`);
  return item;
};

const [loanA, loanB, loanC, loanD] = [0, 1, 2, 3].map((index) => offer(loans, index)) as [
  Offer,
  Offer,
  Offer,
  Offer,
];
const depositA = offer(deposits, 0);

describe('compare slots', () => {
  it('shows two slots, then one more up to the existing limit of three', () => {
    expect([0, 1, 2, 3].map(slotCount)).toEqual([2, 2, 3, MAX_COMPARED]);
  });

  it('fills empty slots in order and replaces a filled slot', () => {
    const one = fillSlot([], 0, loanA);
    const two = fillSlot(one, 1, loanB);
    expect(two.map(({ id }) => id)).toEqual([loanA.id, loanB.id]);
    expect(fillSlot(two, 0, loanC).map(({ id }) => id)).toEqual([loanC.id, loanB.id]);
    const three = fillSlot(two, 2, loanC);
    expect(three).toHaveLength(3);
    expect(fillSlot(three, 3, loanD)).toBe(three);
  });

  it('does not allow the same offer in two slots', () => {
    const selection = fillSlot([], 0, loanA);
    expect(slotConflict(selection, 1, loanA)).toBe('sameOffer');
    expect(fillSlot(selection, 1, loanA)).toBe(selection);
    expect(slotConflict(selection, 0, loanA)).toBeNull();
  });

  it('does not mix a loan with a deposit', () => {
    const selection = fillSlot([], 0, loanA);
    expect(slotConflict(selection, 1, depositA)).toBe('otherKind');
    expect(fillSlot(selection, 1, depositA)).toBe(selection);
    expect(slotConflict(selection, 0, depositA)).toBeNull();
  });
});

describe('compare categories', () => {
  it('uses the real loan types and the two deposit kinds', () => {
    const loanCategories = categoriesFor('loan', ['Станбени', 'Потрошувачки-ненаменски'], mk);
    expect(loanCategories.map(({ label }) => label)).toEqual(['Станбени', 'Потрошувачки-ненаменски']);
    const housing = loans.filter((item) => matchesCategory(item, loanCategories[0]!));
    expect(housing.length).toBe(loanFixture.data.filter((raw) => raw.loanTypeDescription === 'Станбени').length);
    const depositCategories = categoriesFor('deposit', [], mk);
    expect(depositCategories.map(({ label }) => label)).toEqual(['Орочен депозит', 'Депозит по видување']);
    const sight = deposits.filter((item) => matchesCategory(item, depositCategories[1]!));
    expect(sight.every(({ isSightDeposit }) => isSightDeposit)).toBe(true);
  });

  it('counts offers per bank', () => {
    const counts = countByBank(loans);
    const total = [...counts.values()].reduce((sum, count) => sum + count, 0);
    expect(total).toBe(loans.filter(({ bankName }) => bankName !== null).length);
  });

  it('hides only rows whose values are all the same', () => {
    expect(differs({ label: 'a', cells: [{ text: '1', isLowest: false }, { text: '1', isLowest: false }] })).toBe(false);
    expect(differs({ label: 'a', cells: [{ text: '1', isLowest: true }, { text: '2', isLowest: false }] })).toBe(true);
  });
});

describe('saved offers', () => {
  it('saves and unsaves an offer', () => {
    const saved = toggleSaved([], loanA);
    expect(isSaved(saved, loanA)).toBe(true);
    expect(isSaved(saved, loanB)).toBe(false);
    expect(toggleSaved(saved, loanA)).toEqual([]);
  });

  it('keeps loans and deposits apart when listing by kind', () => {
    const saved = toggleSaved(toggleSaved(toggleSaved([], loanA), depositA), loanB);
    expect(savedOfKind(saved, 'loan').map(({ id }) => id)).toEqual([loanA.id, loanB.id]);
    expect(savedOfKind(saved, 'deposit').map(({ id }) => id)).toEqual([depositA.id]);
  });

  it('survives a round trip through storage and ignores broken data', () => {
    const saved = toggleSaved(toggleSaved([], loanA), depositA);
    expect(parseSaved(JSON.stringify(saved))).toEqual(saved);
    expect(parseSaved('not json')).toEqual([]);
    expect(parseSaved(JSON.stringify([{ kind: 'loan' }, 5]))).toEqual([]);
    expect(parseSaved(null)).toEqual([]);
  });

  it('remembers only the bank name of an offer that is no longer published', () => {
    expect(savedBankName(toComparedOffer(loanA))).toBe(loanA.bankName);
    expect(savedBankName({ kind: 'loan', id: 1, identity: '', content: 'broken' })).toBeNull();
  });
});
