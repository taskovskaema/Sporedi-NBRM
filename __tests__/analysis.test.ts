import { analyzeOffer, costDifference } from '@/analysis/analyzeOffer';
import { findRatePeriods } from '@/analysis/ratePeriods';
import { mapDeposits, mapLoans } from '@/api/mappers';
import type { Offer } from '@/api/types';
import { mk } from '@/i18n/mk';

import depositFixture from './fixtures/deposit.json';
import loanFixture from './fixtures/loan.json';

const loans = mapLoans(loanFixture);
const deposits = mapDeposits(depositFixture);

function loan(id: number) {
  const found = loans.find((item) => item.id === id);
  if (!found) {
    throw new Error(`Loan ${id} is missing from the fixture`);
  }
  return found;
}

const quotesOf = (offer: Offer, title: string) =>
  analyzeOffer(offer, mk).find((item) => item.title === title)?.quotes;

describe('extractor on real offers', () => {
  it('61866: insurance and later variable rate', () => {
    expect(quotesOf(loan(61866), 'Осигурување')).toEqual(['Со осигурување од незгода']);
    expect(quotesOf(loan(61866), 'Променлива камата')).toEqual(['Потоа променлива стапка 8.55%']);
    expect(quotesOf(loan(61866), 'Предвремена отплата')).toEqual([]);
    expect(findRatePeriods(loan(61866))).toEqual({ kind: 'none' });
  });

  it('61870: pledge as security', () => {
    expect(quotesOf(loan(61870), 'Обезбедување / Хипотека')).toEqual([
      'Обезбеден со залог на наменска сметка',
    ]);
  });

  it('61880: two fixed years with the published rate', () => {
    expect(findRatePeriods(loan(61880))).toEqual({
      kind: 'single',
      fixedMonths: 24,
      fixedRate: 5,
      laterRate: 'variable',
    });
    expect(quotesOf(loan(61880), 'Осигурување')).toEqual(['СМАРТ со ризико животно осигурување']);
  });

  it('61890: a second fixed rate', () => {
    expect(findRatePeriods(loan(61890))).toEqual({
      kind: 'single',
      fixedMonths: 36,
      fixedRate: 5.3,
      laterRate: 'fixed',
    });
    expect(quotesOf(loan(61890), 'Обезбедување / Хипотека')).toEqual([
      'ЗЕЛЕН КРЕДИТ со 30% грант обезбеден со меница',
    ]);
  });

  it('61901: early repayment and fees', () => {
    const [quote] = quotesOf(loan(61901), 'Предвремена отплата') ?? [];
    expect(quote).toContain('Не се наплаќа надомест за предвремено затварање на кредитот');
    expect(quotesOf(loan(61901), 'Провизии')).toEqual([quote]);
    expect(quotesOf(loan(61901), 'Осигурување')).toEqual([]);
  });

  it('61944: marketing wording is not treated as security', () => {
    expect(quotesOf(loan(61944), 'Обезбедување / Хипотека')).toEqual([]);
  });

  it('61952: several possible fixed periods are not reduced to one', () => {
    expect(findRatePeriods(loan(61952))).toEqual({ kind: 'several' });
  });

  it('61961: keeps the reference rate sentence in one piece', () => {
    expect(quotesOf(loan(61961), 'Променлива камата')).toEqual([
      'после 5та година 3,7 pp + 6m. EURIBOR, мин. 4,95%',
    ]);
  });

  it('61977: states that no insurance policy is required', () => {
    expect(quotesOf(loan(61977), 'Осигурување')).toEqual(['Без полиса за осигурување']);
  });

  it('61981: period length written in words', () => {
    expect(findRatePeriods(loan(61981))).toMatchObject({ fixedMonths: 60, fixedRate: 8 });
  });

  it('62028: published rate differs from the rate in the text', () => {
    expect(findRatePeriods(loan(62028))).toMatchObject({ fixedMonths: 60, fixedRate: null });
    expect(quotesOf(loan(62028), 'Валутна клаузула')?.[0]).toContain('валутна клаузула ЕУР');
  });

  it('62024: fixed period in brackets', () => {
    expect(findRatePeriods(loan(62024))).toMatchObject({ fixedMonths: 24, fixedRate: 4.8 });
  });
});

describe('rules for every published offer', () => {
  it('only quotes text that exists in the offer', () => {
    for (const offer of [...loans, ...deposits]) {
      for (const quote of analyzeOffer(offer, mk).flatMap(({ quotes }) => quotes)) {
        expect(offer.details).toContain(quote);
      }
    }
  });

  it('subtracts the published rates', () => {
    expect(costDifference(loan(61866))).toBeCloseTo(2.2, 10);
    expect(costDifference(loan(61946))).toBeCloseTo(-0.05, 10);
    expect(costDifference({ ...loan(61866), totalCostRate: null })).toBeNull();
  });
});
