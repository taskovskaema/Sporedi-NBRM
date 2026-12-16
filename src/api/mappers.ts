import {
  ApiError,
  isRecord,
  toBoolean,
  toId,
  toNumber,
  toPositive,
  toRate,
  toText,
  toUrl,
  unwrap,
  unwrapList,
  unwrapNestedList,
  type RawRecord,
} from './parse';
import type { Bank, Currency, Deposit, Loan, LookupItem } from './types';

function mapBankRecord(raw: RawRecord, index: number): Bank {
  const name = toText(raw.description) ?? '';
  return {
    id: toId(raw.bankId, index),
    name,
    shortName: toText(raw.shortName) ?? name,
    websiteUrl: toUrl(raw.baseUrl),
    depositsUrl: toUrl(raw.depositUrl),
    loansUrl: toUrl(raw.loanUrl),
    isActive: raw.isActive === true,
  };
}

function mapLookup(payload: unknown, idField: string): LookupItem[] {
  return unwrapList(payload).map((raw, index) => ({
    id: toId(raw[idField], index),
    name: toText(raw.description) ?? '',
    isActive: raw.isActive === true,
  }));
}

function mapDeadlines(payload: unknown): number[] {
  return unwrapNestedList(payload)
    .map((raw) => toNumber(raw.deadlineMonths))
    .filter((months): months is number => months !== null)
    .sort((first, second) => first - second);
}

export function mapBanks(payload: unknown): Bank[] {
  return unwrapList(payload).map(mapBankRecord);
}

export function mapBank(payload: unknown): Bank {
  const data = unwrap(payload);
  if (!isRecord(data)) {
    throw new ApiError('The API did not return a bank');
  }
  return mapBankRecord(data, 0);
}

export function mapCurrencies(payload: unknown): Currency[] {
  return unwrapList(payload).map((raw, index) => ({
    id: toId(raw.currencyId, index),
    name: toText(raw.description) ?? '',
    iso: toText(raw.iso) ?? '',
    isActive: raw.isActive === true,
  }));
}

export const mapInterestRateTypes = (payload: unknown) => mapLookup(payload, 'interesetRateTypeId');
export const mapLoanTypes = (payload: unknown) => mapLookup(payload, 'loanTypeId');
export const mapIncomeTypes = (payload: unknown) => mapLookup(payload, 'incomeTypeId');
export const mapLoanDeadlines = mapDeadlines;
export const mapDepositDeadlines = mapDeadlines;

export function mapLoans(payload: unknown): Loan[] {
  return unwrapList(payload).map((raw, index) => ({
    kind: 'loan',
    id: toId(raw.loanId, index),
    bankName: toText(raw.bankDescription),
    incomeSource: toText(raw.incomeTypeDescription),
    rateType: toText(raw.interesetRateTypeDescription),
    hasCurrencyClause: toBoolean(raw.foreignExchangeClause),
    loanType: toText(raw.loanTypeDescription),
    isSecured: toBoolean(raw.isLoanSecured),
    currency: toText(raw.currencyDescription),
    maxAmount: toPositive(raw.maxAmount),
    maxTermMonths: toPositive(raw.deadlineMonths),
    nominalRate: toRate(raw.nominalInterestRate),
    totalCostRate: toPositive(raw.totalCostRate),
    details: toText(raw.additionalData),
    url: toUrl(raw.urlLoan),
    timestamp: toText(raw.timestamp),
  }));
}

export function mapDeposits(payload: unknown): Deposit[] {
  return unwrapList(payload).map((raw, index) => ({
    kind: 'deposit',
    id: toId(raw.depozitId, index),
    bankName: toText(raw.bankDescription),
    rateType: toText(raw.interesetRateTypeDescription),
    currency: toText(raw.currencyDescription),
    minAmount: toPositive(raw.maxAmount),
    termMonths: toPositive(raw.deadlineMonths),
    isSightDeposit: raw.isSightDeposit === true,
    nominalRate: toRate(raw.nominalInterestRate),
    details: toText(raw.additionalData),
    url: toUrl(raw.urlDeposit),
    timestamp: toText(raw.timestamp),
  }));
}
