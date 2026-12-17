import type { Deposit, Loan } from '@/api/types';
import { calculateSavings } from '@/calculators/savings';
import { summarizeLoan } from '@/finance/loan';
import {
  formatDataDate,
  formatMoney,
  formatMonths,
  formatOfferAmount,
  formatRate,
} from '@/format/format';
import type { Texts } from '@/i18n/language';
import { depositTerm, yesNo } from '@/offers/labels';

export type CompareCell = { text: string; isLowest: boolean };
export type CompareRow = { label: string; cells: CompareCell[] };
export type CompareInput = { amount: number | null; months: number | null };

type MoneyValue = { value: number | null; text: string };

const textRow = (label: string, texts: readonly string[]): CompareRow => ({
  label,
  cells: texts.map((text) => ({ text, isLowest: false })),
});

export const differs = ({ cells }: CompareRow): boolean =>
  new Set(cells.map(({ text }) => text)).size > 1;

export function lowestFlags(values: readonly (number | null)[]): boolean[] {
  const known = values.filter((value) => value !== null);
  const lowest = Math.min(...known);
  const differs = known.some((value) => value !== lowest);
  return values.map((value) => differs && value === lowest);
}

function numberRow(
  label: string,
  values: readonly (number | null)[],
  texts: readonly string[],
  comparable = true,
): CompareRow {
  const flags = lowestFlags(values);
  return {
    label,
    cells: texts.map((text, index) => ({ text, isLowest: comparable && flags[index] === true })),
  };
}

const moneyRow = (label: string, cells: readonly MoneyValue[], comparable: boolean) =>
  numberRow(
    label,
    cells.map(({ value }) => value),
    cells.map(({ text }) => text),
    comparable,
  );

export const hasMixedCurrencies = (offers: readonly { currency: string | null }[]): boolean =>
  new Set(offers.map(({ currency }) => currency)).size > 1;

export function loanFactRows(loans: readonly Loan[], t: Texts): CompareRow[] {
  const sameCurrency = !hasMixedCurrencies(loans);
  return [
    textRow(t.loanKind, loans.map(({ loanType }) => loanType ?? t.noData)),
    textRow(t.rateType, loans.map(({ rateType }) => rateType ?? t.noData)),
    numberRow(
      t.nominalRate,
      loans.map(({ nominalRate }) => nominalRate),
      loans.map(({ nominalRate }) => formatRate(nominalRate, t)),
    ),
    numberRow(
      t.totalCostRate,
      loans.map(({ totalCostRate }) => totalCostRate),
      loans.map(({ totalCostRate }) => formatRate(totalCostRate, t)),
    ),
    numberRow(
      t.maxTerm,
      loans.map(({ maxTermMonths }) => maxTermMonths),
      loans.map(({ maxTermMonths }) => formatMonths(maxTermMonths, t)),
    ),
    numberRow(
      t.maxAmount,
      loans.map(({ maxAmount }) => maxAmount),
      loans.map(({ maxAmount, currency }) => formatOfferAmount(maxAmount, currency, t)),
      sameCurrency,
    ),
    textRow(t.currency, loans.map(({ currency }) => currency ?? t.noData)),
    textRow(t.currencyClause, loans.map(({ hasCurrencyClause }) => yesNo(hasCurrencyClause, t))),
    textRow(t.secured, loans.map(({ isSecured }) => yesNo(isSecured, t))),
    textRow(t.incomeSource, loans.map(({ incomeSource }) => incomeSource ?? t.noData)),
    textRow(t.dataDate, loans.map(({ timestamp }) => formatDataDate(timestamp, t))),
  ];
}

export function depositFactRows(deposits: readonly Deposit[], t: Texts): CompareRow[] {
  const sameCurrency = !hasMixedCurrencies(deposits);
  return [
    textRow(t.rateType, deposits.map(({ rateType }) => rateType ?? t.noData)),
    numberRow(
      t.nominalRate,
      deposits.map(({ nominalRate }) => nominalRate),
      deposits.map(({ nominalRate }) => formatRate(nominalRate, t)),
    ),
    numberRow(
      t.term,
      deposits.map(({ isSightDeposit, termMonths }) => (isSightDeposit ? null : termMonths)),
      deposits.map((deposit) => depositTerm(deposit, t)),
    ),
    numberRow(
      t.minDeposit,
      deposits.map(({ minAmount }) => minAmount),
      deposits.map(({ minAmount, currency }) => formatOfferAmount(minAmount, currency, t)),
      sameCurrency,
    ),
    textRow(t.currency, deposits.map(({ currency }) => currency ?? t.noData)),
    textRow(t.dataDate, deposits.map(({ timestamp }) => formatDataDate(timestamp, t))),
  ];
}

function loanObstacle(loan: Loan, amount: number, months: number, t: Texts): string | null {
  if (loan.nominalRate === null) {
    return t.noData;
  }
  if (loan.maxAmount !== null && amount > loan.maxAmount) {
    return t.aboveMaxAmount;
  }
  return loan.maxTermMonths !== null && months > loan.maxTermMonths ? t.aboveMaxTerm : null;
}

export function loanResultRows(loans: readonly Loan[], input: CompareInput, t: Texts): CompareRow[] {
  const { amount, months } = input;
  if (amount === null || months === null) {
    return [];
  }
  const sameCurrency = !hasMixedCurrencies(loans);
  const results = loans.map((loan) => {
    const obstacle = loanObstacle(loan, amount, months, t);
    const summary =
      obstacle === null && loan.nominalRate !== null
        ? summarizeLoan({ principal: amount, annualRate: loan.nominalRate, months })
        : null;
    const money = (value: number | undefined): MoneyValue =>
      value === undefined
        ? { value: null, text: obstacle ?? t.noData }
        : { value, text: formatMoney(value, loan.currency, t) };
    return {
      payment: money(summary?.monthlyPayment),
      total: money(summary?.totalPaid),
      interest: money(summary?.totalInterest),
    };
  });
  return [
    moneyRow(t.monthlyPayment, results.map(({ payment }) => payment), sameCurrency),
    moneyRow(t.totalPaid, results.map(({ total }) => total), sameCurrency),
    moneyRow(t.totalInterest, results.map(({ interest }) => interest), sameCurrency),
  ];
}

function grossInterest(deposit: Deposit, amount: number, months: number, t: Texts): MoneyValue {
  if (deposit.isSightDeposit) {
    return { value: null, text: t.noDepositTerm };
  }
  if (deposit.termMonths === null) {
    return { value: null, text: t.noData };
  }
  if (deposit.termMonths !== months) {
    return { value: null, text: t.onlyForTerm(formatMonths(deposit.termMonths, t)) };
  }
  const { summary, isBelowMinimum } = calculateSavings(deposit, amount);
  if (isBelowMinimum) {
    return { value: null, text: t.belowMinAmount };
  }
  return summary === null
    ? { value: null, text: t.noData }
    : { value: summary.interest, text: formatMoney(summary.interest, deposit.currency, t) };
}

export function depositResultRows(
  deposits: readonly Deposit[],
  input: CompareInput,
  t: Texts,
): CompareRow[] {
  const { amount, months } = input;
  if (amount === null || months === null) {
    return [];
  }
  return [
    moneyRow(
      t.grossInterest,
      deposits.map((deposit) => grossInterest(deposit, amount, months, t)),
      !hasMixedCurrencies(deposits),
    ),
  ];
}
