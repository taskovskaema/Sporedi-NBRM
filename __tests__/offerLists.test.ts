import { mapDepositDeadlines, mapDeposits, mapLoans } from '@/api/mappers';
import { publishedRateTypes } from '@/api/rateTypes';
import type { Deposit, Loan } from '@/api/types';
import {
  cleanDigits,
  cleanTermDigits,
  countDepositFilters,
  countLoanFilters,
  currencyOptions,
  depositEstimate,
  depositTermOptions,
  emptyDepositFilters,
  emptyLoanFilters,
  filterDeposits,
  filterLoans,
  parseDigits,
  parseTermDigits,
  preferredCurrency,
  requiredLoan,
  SIGHT_TERM,
  sortDeposits,
  sortLoans,
  type DepositQuery,
  type LoanQuery,
} from '@/offers/filters';

import depositDeadlineFixture from './fixtures/depositDeadlineMonths.json';
import depositFixture from './fixtures/deposit.json';
import loanFixture from './fixtures/loan.json';

const loans = mapLoans(loanFixture);
const deposits = mapDeposits(depositFixture);
const deadlines = mapDepositDeadlines(depositDeadlineFixture);
const rawLoans = loanFixture.data;
const rawDeposits = depositFixture.data;
const notSaved = () => false;

const euroLoans: LoanQuery = { currency: 'ЕУР', category: { kind: 'all' }, amount: null, termMonths: null };
const denarDeposits: DepositQuery = { currency: 'МКД', savedOnly: false, amount: null, termMonths: null };

const ids = (offers: readonly { id: number }[]) => offers.map(({ id }) => id).sort();

const firstLoan = (): Loan => {
  const loan = loans.find(({ currency }) => currency === 'ЕУР');
  if (!loan) {
    throw new Error('fixture has no EUR loan');
  }
  return loan;
};

const fixedDeposit = (): Deposit => {
  const deposit = deposits.find(
    ({ rateType, isSightDeposit, details, currency }) =>
      currency === 'МКД' &&
      rateType === publishedRateTypes.fixed &&
      !isSightDeposit &&
      !/антиципатив/i.test(details ?? ''),
  );
  if (!deposit) {
    throw new Error('fixture has no fixed MKD term deposit');
  }
  return deposit;
};

describe('loan list filters', () => {
  it('shows only the selected currency', () => {
    const result = filterLoans(loans, euroLoans, emptyLoanFilters, notSaved);
    expect(result.length).toBe(rawLoans.filter((raw) => raw.currencyDescription === 'ЕУР').length);
    expect(result.every(({ currency }) => currency === 'ЕУР')).toBe(true);
  });

  it('compares the amount only within the selected currency, without conversion', () => {
    const result = filterLoans(loans, { ...euroLoans, amount: 20000 }, emptyLoanFilters, notSaved);
    const expected = rawLoans
      .filter((raw) => raw.currencyDescription === 'ЕУР' && raw.maxAmount >= 20000)
      .map((raw) => raw.loanId)
      .sort();
    expect(ids(result)).toEqual(expected);
    const denar = filterLoans(loans, { ...euroLoans, currency: 'МКД', amount: 20000 }, emptyLoanFilters, notSaved);
    expect(denar.every(({ currency }) => currency === 'МКД')).toBe(true);
  });

  it('excludes an unknown maximum amount only when filtering by amount', () => {
    const unknown: Loan = { ...firstLoan(), id: -1, maxAmount: null };
    expect(ids(filterLoans([unknown], euroLoans, emptyLoanFilters, notSaved))).toEqual([-1]);
    expect(filterLoans([unknown], { ...euroLoans, amount: 1 }, emptyLoanFilters, notSaved)).toEqual([]);
  });

  it('keeps offers whose maximum term covers the entered term', () => {
    const result = filterLoans(loans, { ...euroLoans, termMonths: 240 }, emptyLoanFilters, notSaved);
    const expected = rawLoans
      .filter((raw) => raw.currencyDescription === 'ЕУР' && raw.deadlineMonths >= 240)
      .map((raw) => raw.loanId)
      .sort();
    expect(ids(result)).toEqual(expected);
    const unknownTerm: Loan = { ...firstLoan(), id: -2, maxTermMonths: null };
    expect(filterLoans([unknownTerm], { ...euroLoans, termMonths: 12 }, emptyLoanFilters, notSaved)).toEqual([]);
    expect(filterLoans([unknownTerm], euroLoans, emptyLoanFilters, notSaved)).toHaveLength(1);
  });

  it('filters by amount and term together, and by neither when both fields are empty', () => {
    const both = filterLoans(loans, { ...euroLoans, amount: 120000, termMonths: 240 }, emptyLoanFilters, notSaved);
    const expected = rawLoans
      .filter((raw) => raw.currencyDescription === 'ЕУР' && raw.maxAmount >= 120000 && raw.deadlineMonths >= 240)
      .map((raw) => raw.loanId)
      .sort();
    expect(both.length).toBeGreaterThan(0);
    expect(ids(both)).toEqual(expected);
    expect(both.map(({ id }) => id)).toContain(61894);
    const neither = filterLoans(loans, euroLoans, emptyLoanFilters, notSaved);
    expect(neither.length).toBe(rawLoans.filter((raw) => raw.currencyDescription === 'ЕУР').length);
  });

  it('reads the term field: empty means no filter, invalid terms are ignored', () => {
    expect(cleanTermDigits('240 месеци')).toBe('240');
    expect(cleanTermDigits('12345')).toBe('123');
    expect(parseTermDigits('')).toBeNull();
    expect(parseTermDigits('0')).toBeNull();
    expect(parseTermDigits('601')).toBeNull();
    expect(parseTermDigits('240')).toBe(240);
  });

  it('filters by the calculated housing loan amount, not the property value', () => {
    const required = requiredLoan('400000', '100000');
    const amount = required.status === 'ready' ? required.amount : null;
    expect(amount).toBe(300000);
    const housing = filterLoans(
      loans,
      { ...euroLoans, category: { kind: 'type', loanType: 'Станбени' }, amount },
      emptyLoanFilters,
      notSaved,
    );
    const expected = rawLoans
      .filter(
        (raw) => raw.currencyDescription === 'ЕУР' && raw.loanTypeDescription === 'Станбени' && raw.maxAmount >= 300000,
      )
      .map((raw) => raw.loanId)
      .sort();
    expect(ids(housing)).toEqual(expected);
  });

  it.each([
    ['rateType', { rateType: 'Фиксна' }, (raw: (typeof rawLoans)[number]) => raw.interesetRateTypeDescription === 'Фиксна'],
    ['incomeSource', { incomeSource: 'Банката' }, (raw: (typeof rawLoans)[number]) => raw.incomeTypeDescription === 'Банката'],
    ['isSecured', { isSecured: false }, (raw: (typeof rawLoans)[number]) => raw.isLoanSecured === false],
    ['hasCurrencyClause', { hasCurrencyClause: true }, (raw: (typeof rawLoans)[number]) => raw.foreignExchangeClause === true],
  ] as const)('filters by %s', (_name, filter, rawMatch) => {
    const result = filterLoans(loans, euroLoans, { ...emptyLoanFilters, ...filter }, notSaved);
    const expected = rawLoans
      .filter((raw) => raw.currencyDescription === 'ЕУР' && rawMatch(raw))
      .map((raw) => raw.loanId)
      .sort();
    expect(result.length).toBeGreaterThan(0);
    expect(ids(result)).toEqual(expected);
  });

  it('filters by several banks using the full bank names', () => {
    const names = [...new Set(rawLoans.map((raw) => raw.bankDescription))].slice(0, 2);
    const result = filterLoans(loans, euroLoans, { ...emptyLoanFilters, banks: names }, notSaved);
    expect(result.length).toBeGreaterThan(0);
    expect(result.every(({ bankName }) => bankName !== null && names.includes(bankName))).toBe(true);
  });

  it('never treats an unknown value as false', () => {
    const unknown: Loan = {
      ...firstLoan(),
      id: -3,
      isSecured: null,
      hasCurrencyClause: null,
      incomeSource: null,
      rateType: null,
    };
    const run = (filters: Partial<typeof emptyLoanFilters>) =>
      filterLoans([unknown], euroLoans, { ...emptyLoanFilters, ...filters }, notSaved);
    expect(run({ isSecured: false })).toEqual([]);
    expect(run({ hasCurrencyClause: false })).toEqual([]);
    expect(run({ incomeSource: 'Друга банка' })).toEqual([]);
    expect(run({ rateType: 'Фиксна' })).toEqual([]);
    expect(run({})).toHaveLength(1);
  });

  it('filters by loan type and by saved offers', () => {
    const housing = filterLoans(loans, { ...euroLoans, category: { kind: 'type', loanType: 'Станбени' } }, emptyLoanFilters, notSaved);
    expect(housing.length).toBe(
      rawLoans.filter((raw) => raw.currencyDescription === 'ЕУР' && raw.loanTypeDescription === 'Станбени').length,
    );
    const savedId = housing[0]?.id;
    const saved = filterLoans(
      loans,
      { ...euroLoans, category: { kind: 'saved' } },
      emptyLoanFilters,
      (offer) => offer.id === savedId,
    );
    expect(ids(saved)).toEqual([savedId]);
  });

  it('counts the active filters', () => {
    expect(countLoanFilters(emptyLoanFilters)).toBe(0);
    expect(
      countLoanFilters({
        rateType: 'Фиксна',
        banks: ['a', 'b'],
        incomeSource: 'Банката',
        isSecured: false,
        hasCurrencyClause: true,
      }),
    ).toBe(5);
    expect(countDepositFilters({ rateType: 'Фиксна', banks: ['a'] })).toBe(2);
    expect(countDepositFilters(emptyDepositFilters)).toBe(0);
  });
});

describe('deposit list filters', () => {
  it('shows only the selected currency', () => {
    const result = filterDeposits(deposits, denarDeposits, emptyDepositFilters, notSaved);
    expect(result.length).toBe(rawDeposits.filter((raw) => raw.currencyDescription === 'МКД').length);
  });

  it('keeps offers whose minimum is at most the amount and drops an unknown minimum only then', () => {
    const result = filterDeposits(deposits, { ...denarDeposits, amount: 50000 }, emptyDepositFilters, notSaved);
    const expected = rawDeposits
      .filter((raw) => raw.currencyDescription === 'МКД' && raw.maxAmount > 0 && raw.maxAmount <= 50000)
      .map((raw) => raw.depozitId)
      .sort();
    expect(ids(result)).toEqual(expected);
    const unknown: Deposit = { ...fixedDeposit(), id: -4, minAmount: null };
    expect(filterDeposits([unknown], denarDeposits, emptyDepositFilters, notSaved)).toHaveLength(1);
    expect(filterDeposits([unknown], { ...denarDeposits, amount: 1 }, emptyDepositFilters, notSaved)).toEqual([]);
  });

  it('matches the exact term and keeps sight deposits apart', () => {
    const twelve = filterDeposits(deposits, { ...denarDeposits, termMonths: 12 }, emptyDepositFilters, notSaved);
    expect(twelve.length).toBe(
      rawDeposits.filter((raw) => raw.currencyDescription === 'МКД' && !raw.isSightDeposit && raw.deadlineMonths === 12).length,
    );
    const sight = filterDeposits(deposits, { ...denarDeposits, termMonths: SIGHT_TERM }, emptyDepositFilters, notSaved);
    expect(sight.length).toBeGreaterThan(0);
    expect(sight.every(({ isSightDeposit }) => isSightDeposit)).toBe(true);
  });

  it('filters by rate type, banks and saved offers', () => {
    const variable = filterDeposits(deposits, denarDeposits, { ...emptyDepositFilters, rateType: 'Варијабилна' }, notSaved);
    expect(variable.length).toBe(
      rawDeposits.filter((raw) => raw.currencyDescription === 'МКД' && raw.interesetRateTypeDescription === 'Варијабилна').length,
    );
    const bank = rawDeposits[0]?.bankDescription ?? '';
    const byBank = filterDeposits(deposits, denarDeposits, { ...emptyDepositFilters, banks: [bank] }, notSaved);
    expect(byBank.length).toBeGreaterThan(0);
    expect(byBank.every(({ bankName }) => bankName === bank)).toBe(true);
    const savedId = byBank[0]?.id;
    const saved = filterDeposits(deposits, { ...denarDeposits, savedOnly: true }, emptyDepositFilters, (offer) => offer.id === savedId);
    expect(ids(saved)).toEqual([savedId]);
  });

  it('takes the term list from the API and offers sight deposits only where they are marked', () => {
    const options = depositTermOptions(deadlines, deposits, 'МКД');
    expect(options[0]).toBe(SIGHT_TERM);
    expect(options.slice(1)).toEqual(deadlines.filter((months) => months > 0));
    const withoutSight = deposits.filter(({ isSightDeposit }) => !isSightDeposit);
    expect(depositTermOptions(deadlines, withoutSight, 'МКД')).not.toContain(SIGHT_TERM);
  });
});

describe('currency choices', () => {
  it('lists the currencies in the data with denars and euros first', () => {
    expect(currencyOptions(loans)).toEqual(['МКД', 'ЕУР', 'УСД']);
    expect(currencyOptions([])).toEqual([]);
    expect(preferredCurrency(['МКД', 'ЕУР'], true)).toBe('ЕУР');
    expect(preferredCurrency(['МКД', 'ЕУР'], false)).toBe('МКД');
    expect(preferredCurrency(['УСД'], false)).toBe('УСД');
    expect(preferredCurrency([], false)).toBeNull();
  });

  it('reads only digits from the amount field', () => {
    expect(cleanDigits('1.500.000 ден.')).toBe('1500000');
    expect(parseDigits('')).toBeNull();
    expect(parseDigits('0')).toBeNull();
    expect(parseDigits('300000')).toBe(300000);
  });
});

describe('list sorting', () => {
  it('sorts loans by lowest СВТ, lowest nominal rate and longest term, unknown values last', () => {
    const unknown: Loan = { ...firstLoan(), id: -5, totalCostRate: null, nominalRate: null, maxTermMonths: null };
    const list = [unknown, ...loans];
    const byCost = sortLoans(list, 'totalCostRate');
    expect(byCost[0]?.totalCostRate).toBe(Math.min(...rawLoans.map((raw) => raw.totalCostRate)));
    expect(byCost.at(-1)?.id).toBe(-5);
    const byNominal = sortLoans(list, 'nominalRate');
    expect(byNominal[0]?.nominalRate).toBe(Math.min(...rawLoans.map((raw) => raw.nominalInterestRate)));
    expect(byNominal.at(-1)?.id).toBe(-5);
    const byTerm = sortLoans(list, 'longestTerm');
    expect(byTerm[0]?.maxTermMonths).toBe(Math.max(...rawLoans.map((raw) => raw.deadlineMonths)));
    expect(byTerm.at(-1)?.id).toBe(-5);
    expect(byCost).toHaveLength(list.length);
  });

  it('sorts deposits by highest rate, lowest minimum and shortest term', () => {
    const byRate = sortDeposits(deposits, 'highestRate');
    const rates = deposits.map(({ nominalRate }) => nominalRate).filter((rate): rate is number => rate !== null);
    expect(byRate[0]?.nominalRate).toBe(Math.max(...rates));
    const byMinimum = sortDeposits(deposits, 'lowestMinimum');
    const firstUnknown = byMinimum.findIndex(({ minAmount }) => minAmount === null);
    expect(firstUnknown).toBeGreaterThan(0);
    expect(byMinimum.slice(firstUnknown).every(({ minAmount }) => minAmount === null)).toBe(true);
    const byTerm = sortDeposits(deposits, 'shortestTerm');
    expect(byTerm[0]?.isSightDeposit).toBe(true);
  });
});

describe('housing loan calculation', () => {
  it('subtracts the own contribution and shows its share of the value', () => {
    expect(requiredLoan('150000', '30000')).toEqual({ status: 'ready', amount: 120000, contributionPercent: 20 });
    expect(requiredLoan('100000', '')).toEqual({ status: 'ready', amount: 100000, contributionPercent: 0 });
  });

  it('reports missing or impossible inputs', () => {
    expect(requiredLoan('', '')).toEqual({ status: 'empty' });
    expect(requiredLoan('', '0')).toEqual({ status: 'empty' });
    expect(requiredLoan('', '5000')).toEqual({ status: 'error', error: 'priceMissing' });
    expect(requiredLoan('0', '')).toEqual({ status: 'error', error: 'invalidAmounts' });
    expect(requiredLoan('100000', '100000')).toEqual({ status: 'error', error: 'contributionTooHigh' });
    expect(requiredLoan('99999999999999999', '1')).toEqual({ status: 'error', error: 'invalidAmounts' });
  });
});

describe('deposit estimate on the list', () => {
  const withTerms = (annualRate: number, months: number): Deposit => ({
    ...fixedDeposit(),
    nominalRate: annualRate,
    termMonths: months,
    minAmount: null,
  });

  it.each([
    [100000, 2.6, 36, '7800.00'],
    [100000, 1.1, 12, '1100.00'],
    [50000, 0.3, 3, '37.50'],
  ])('%d at %d %% for %d months gives %s', (amount, rate, months, interest) => {
    const summary = depositEstimate(withTerms(rate, months), amount, months);
    expect(summary?.interest.toFixed(2)).toBe(interest);
    expect(summary?.payout.toFixed(2)).toBe((amount + Number(interest)).toFixed(2));
  });

  it('shows no number unless the amount, the exact term and a fixed rate are given', () => {
    const deposit = withTerms(2.6, 36);
    expect(depositEstimate(deposit, null, 36)).toBeNull();
    expect(depositEstimate(deposit, 100000, null)).toBeNull();
    expect(depositEstimate(deposit, 100000, 12)).toBeNull();
    expect(depositEstimate({ ...deposit, rateType: publishedRateTypes.variable }, 100000, 36)).toBeNull();
    expect(depositEstimate({ ...deposit, rateType: null }, 100000, 36)).toBeNull();
    expect(depositEstimate({ ...deposit, isSightDeposit: true }, 100000, 36)).toBeNull();
    expect(depositEstimate({ ...deposit, minAmount: 200000 }, 100000, 36)).toBeNull();
    expect(depositEstimate({ ...deposit, details: 'Антиципативна исплата на камата.' }, 100000, 36)).toBeNull();
  });
});
