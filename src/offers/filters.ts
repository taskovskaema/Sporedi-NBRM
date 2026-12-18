import type { Deposit, Loan, Offer } from '@/api/types';
import { checkDepositCalculation } from '@/calculators/depositCalculation';
import type { DepositSummary } from '@/finance/deposit';
import { parseMonths } from '@/format/parseInput';

export const SIGHT_TERM = 0;
export const HOUSING_LOAN_TYPE = 'Станбени';
export const MAX_AMOUNT_DIGITS = 12;
const PREFERRED_CURRENCIES = ['МКД', 'ЕУР', 'УСД'];

export type LoanFilters = {
  rateType: string | null;
  banks: readonly string[];
  incomeSource: string | null;
  isSecured: boolean | null;
  hasCurrencyClause: boolean | null;
};

export type DepositFilters = {
  rateType: string | null;
  banks: readonly string[];
};

export const emptyLoanFilters: LoanFilters = {
  rateType: null,
  banks: [],
  incomeSource: null,
  isSecured: null,
  hasCurrencyClause: null,
};

export const emptyDepositFilters: DepositFilters = { rateType: null, banks: [] };

export type LoanCategory = { kind: 'all' } | { kind: 'type'; loanType: string } | { kind: 'saved' };

export type LoanQuery = {
  currency: string;
  category: LoanCategory;
  amount: number | null;
  termMonths: number | null;
};

export type DepositQuery = {
  currency: string;
  savedOnly: boolean;
  amount: number | null;
  termMonths: number | null;
};

export type LoanSort = 'totalCostRate' | 'nominalRate' | 'longestTerm';
export type DepositSort = 'highestRate' | 'lowestMinimum' | 'shortestTerm';

type IsSaved = (offer: Offer) => boolean;

const matches = <Value>(selected: Value | null, actual: Value | null) =>
  selected === null || selected === actual;

const matchesBank = (banks: readonly string[], { bankName }: Offer) =>
  banks.length === 0 || (bankName !== null && banks.includes(bankName));

export const cleanDigits = (text: string): string =>
  text.replace(/\D/g, '').slice(0, MAX_AMOUNT_DIGITS);

export function parseDigits(digits: string): number | null {
  if (digits === '') {
    return null;
  }
  const value = Number(digits);
  return Number.isSafeInteger(value) && value > 0 ? value : null;
}

export function currencyOptions(offers: readonly Offer[]): string[] {
  const present = [
    ...new Set(offers.map(({ currency }) => currency).filter((code): code is string => code !== null)),
  ];
  const preferred = PREFERRED_CURRENCIES.filter((code) => present.includes(code));
  const others = present.filter((code) => !PREFERRED_CURRENCIES.includes(code)).sort();
  return [...preferred, ...others];
}

export function preferredCurrency(options: readonly string[], housing: boolean): string | null {
  const wanted = housing ? ['ЕУР', 'МКД'] : ['МКД', 'ЕУР'];
  return wanted.find((code) => options.includes(code)) ?? options[0] ?? null;
}

export const MAX_TERM_DIGITS = 3;

export const cleanTermDigits = (text: string): string => text.replace(/\D/g, '').slice(0, MAX_TERM_DIGITS);

export const parseTermDigits = (digits: string): number | null => (digits === '' ? null : parseMonths(digits));

export function countLoanFilters(filters: LoanFilters): number {
  return [
    filters.rateType !== null,
    filters.banks.length > 0,
    filters.incomeSource !== null,
    filters.isSecured !== null,
    filters.hasCurrencyClause !== null,
  ].filter(Boolean).length;
}

export const countDepositFilters = (filters: DepositFilters): number =>
  Number(filters.rateType !== null) + Number(filters.banks.length > 0);

function matchesLoanCategory(category: LoanCategory, loan: Loan, isSaved: IsSaved): boolean {
  switch (category.kind) {
    case 'all':
      return true;
    case 'type':
      return loan.loanType === category.loanType;
    case 'saved':
      return isSaved(loan);
  }
}

export function filterLoans(
  loans: readonly Loan[],
  query: LoanQuery,
  filters: LoanFilters,
  isSaved: IsSaved,
): Loan[] {
  const term = query.termMonths;
  return loans.filter(
    (loan) =>
      loan.currency === query.currency &&
      matchesLoanCategory(query.category, loan, isSaved) &&
      (query.amount === null || (loan.maxAmount !== null && loan.maxAmount >= query.amount)) &&
      (term === null || (loan.maxTermMonths !== null && loan.maxTermMonths >= term)) &&
      matches(filters.rateType, loan.rateType) &&
      matches(filters.incomeSource, loan.incomeSource) &&
      matches(filters.isSecured, loan.isSecured) &&
      matches(filters.hasCurrencyClause, loan.hasCurrencyClause) &&
      matchesBank(filters.banks, loan),
  );
}

function matchesDepositTerm(termMonths: number | null, deposit: Deposit): boolean {
  if (termMonths === null) {
    return true;
  }
  if (termMonths === SIGHT_TERM) {
    return deposit.isSightDeposit;
  }
  return !deposit.isSightDeposit && deposit.termMonths === termMonths;
}

export function filterDeposits(
  deposits: readonly Deposit[],
  query: DepositQuery,
  filters: DepositFilters,
  isSaved: IsSaved,
): Deposit[] {
  return deposits.filter(
    (deposit) =>
      deposit.currency === query.currency &&
      (!query.savedOnly || isSaved(deposit)) &&
      (query.amount === null || (deposit.minAmount !== null && deposit.minAmount <= query.amount)) &&
      matchesDepositTerm(query.termMonths, deposit) &&
      matches(filters.rateType, deposit.rateType) &&
      matchesBank(filters.banks, deposit),
  );
}

export function depositTermOptions(
  deadlines: readonly number[],
  deposits: readonly Deposit[],
  currency: string,
): number[] {
  const hasSight = deposits.some((deposit) => deposit.currency === currency && deposit.isSightDeposit);
  const positive = [...new Set(deadlines.filter((months) => Number.isInteger(months) && months > 0))].sort(
    (first, second) => first - second,
  );
  return hasSight ? [SIGHT_TERM, ...positive] : positive;
}

function sortByKnown<Item>(
  items: readonly Item[],
  value: (item: Item) => number | null,
  direction: 1 | -1,
): Item[] {
  return [...items].sort((first, second) => {
    const left = value(first);
    const right = value(second);
    if (left === null || right === null) {
      return Number(left === null) - Number(right === null);
    }
    return direction * (left - right);
  });
}

export function sortLoans(loans: readonly Loan[], sort: LoanSort): Loan[] {
  switch (sort) {
    case 'totalCostRate':
      return sortByKnown(loans, (loan) => loan.totalCostRate, 1);
    case 'nominalRate':
      return sortByKnown(loans, (loan) => loan.nominalRate, 1);
    case 'longestTerm':
      return sortByKnown(loans, (loan) => loan.maxTermMonths, -1);
  }
}

const depositTermValue = (deposit: Deposit): number | null =>
  deposit.isSightDeposit ? SIGHT_TERM : deposit.termMonths;

export function sortDeposits(deposits: readonly Deposit[], sort: DepositSort): Deposit[] {
  switch (sort) {
    case 'highestRate':
      return sortByKnown(deposits, (deposit) => deposit.nominalRate, -1);
    case 'lowestMinimum':
      return sortByKnown(deposits, (deposit) => deposit.minAmount, 1);
    case 'shortestTerm':
      return sortByKnown(deposits, depositTermValue, 1);
  }
}

export type RequiredLoan =
  | { status: 'empty' }
  | { status: 'error'; error: 'priceMissing' | 'invalidAmounts' | 'contributionTooHigh' }
  | { status: 'ready'; amount: number; contributionPercent: number };

export function requiredLoan(priceDigits: string, ownDigits: string): RequiredLoan {
  const own = ownDigits === '' ? 0 : Number(ownDigits);
  if (priceDigits === '') {
    return own === 0 ? { status: 'empty' } : { status: 'error', error: 'priceMissing' };
  }
  const price = Number(priceDigits);
  if (!Number.isSafeInteger(price) || price <= 0 || !Number.isSafeInteger(own) || own < 0) {
    return { status: 'error', error: 'invalidAmounts' };
  }
  if (own >= price) {
    return { status: 'error', error: 'contributionTooHigh' };
  }
  return { status: 'ready', amount: price - own, contributionPercent: (own / price) * 100 };
}

export function depositEstimate(
  deposit: Deposit,
  amount: number | null,
  termMonths: number | null,
): DepositSummary | null {
  if (
    amount === null ||
    termMonths === null ||
    termMonths === SIGHT_TERM ||
    deposit.isSightDeposit ||
    deposit.termMonths !== termMonths
  ) {
    return null;
  }
  const check = checkDepositCalculation(deposit, String(amount));
  return check.status === 'ready' ? check.summary : null;
}
