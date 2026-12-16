import type { Deposit, Loan } from '@/api/types';
import { calculateSavings } from '@/calculators/savings';
import { summarizeLoan } from '@/finance/loan';
import {
  formatDataDate,
  formatMoney,
  formatMonths,
  formatOfferAmount,
  formatRate,
  NO_DATA,
} from '@/format/format';
import { depositTerm, yesNo } from '@/offers/labels';

export type CompareCell = { text: string; isLowest: boolean };
export type CompareRow = { label: string; cells: CompareCell[] };
export type CompareInput = { amount: number | null; months: number | null };

type MoneyValue = { value: number | null; text: string };

const textRow = (label: string, texts: readonly string[]): CompareRow => ({
  label,
  cells: texts.map((text) => ({ text, isLowest: false })),
});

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

export function loanFactRows(loans: readonly Loan[]): CompareRow[] {
  const sameCurrency = !hasMixedCurrencies(loans);
  return [
    textRow('Вид на кредит', loans.map(({ loanType }) => loanType ?? NO_DATA)),
    textRow('Тип на каматна стапка', loans.map(({ rateType }) => rateType ?? NO_DATA)),
    numberRow(
      'Номинална каматна стапка',
      loans.map(({ nominalRate }) => nominalRate),
      loans.map(({ nominalRate }) => formatRate(nominalRate)),
    ),
    numberRow(
      'Стапка на вкупни трошоци (ГСТ)',
      loans.map(({ totalCostRate }) => totalCostRate),
      loans.map(({ totalCostRate }) => formatRate(totalCostRate)),
    ),
    numberRow(
      'Максимален рок',
      loans.map(({ maxTermMonths }) => maxTermMonths),
      loans.map(({ maxTermMonths }) => formatMonths(maxTermMonths)),
    ),
    numberRow(
      'Најголем износ',
      loans.map(({ maxAmount }) => maxAmount),
      loans.map(({ maxAmount, currency }) => formatOfferAmount(maxAmount, currency)),
      sameCurrency,
    ),
    textRow('Валута', loans.map(({ currency }) => currency ?? NO_DATA)),
    textRow('Валутна клаузула', loans.map(({ hasCurrencyClause }) => yesNo(hasCurrencyClause))),
    textRow('Обезбеден', loans.map(({ isSecured }) => yesNo(isSecured))),
    textRow('Примања во', loans.map(({ incomeSource }) => incomeSource ?? NO_DATA)),
    textRow('Датум на податоците', loans.map(({ timestamp }) => formatDataDate(timestamp))),
  ];
}

export function depositFactRows(deposits: readonly Deposit[]): CompareRow[] {
  const sameCurrency = !hasMixedCurrencies(deposits);
  return [
    textRow('Тип на каматна стапка', deposits.map(({ rateType }) => rateType ?? NO_DATA)),
    numberRow(
      'Номинална каматна стапка',
      deposits.map(({ nominalRate }) => nominalRate),
      deposits.map(({ nominalRate }) => formatRate(nominalRate)),
    ),
    numberRow(
      'Рок',
      deposits.map(({ isSightDeposit, termMonths }) => (isSightDeposit ? null : termMonths)),
      deposits.map(depositTerm),
    ),
    numberRow(
      'Минимален износ на депозит',
      deposits.map(({ minAmount }) => minAmount),
      deposits.map(({ minAmount, currency }) => formatOfferAmount(minAmount, currency)),
      sameCurrency,
    ),
    textRow('Валута', deposits.map(({ currency }) => currency ?? NO_DATA)),
    textRow('Датум на податоците', deposits.map(({ timestamp }) => formatDataDate(timestamp))),
  ];
}

function loanObstacle(loan: Loan, amount: number, months: number): string | null {
  if (loan.nominalRate === null) {
    return NO_DATA;
  }
  if (loan.maxAmount !== null && amount > loan.maxAmount) {
    return 'Над најголемиот износ';
  }
  return loan.maxTermMonths !== null && months > loan.maxTermMonths ? 'Над максималниот рок' : null;
}

export function loanResultRows(loans: readonly Loan[], input: CompareInput): CompareRow[] {
  const { amount, months } = input;
  if (amount === null || months === null) {
    return [];
  }
  const sameCurrency = !hasMixedCurrencies(loans);
  const results = loans.map((loan) => {
    const obstacle = loanObstacle(loan, amount, months);
    const summary =
      obstacle === null && loan.nominalRate !== null
        ? summarizeLoan({ principal: amount, annualRate: loan.nominalRate, months })
        : null;
    const money = (value: number | undefined): MoneyValue =>
      value === undefined
        ? { value: null, text: obstacle ?? NO_DATA }
        : { value, text: formatMoney(value, loan.currency) };
    return {
      payment: money(summary?.monthlyPayment),
      total: money(summary?.totalPaid),
      interest: money(summary?.totalInterest),
    };
  });
  return [
    moneyRow('Месечна рата', results.map(({ payment }) => payment), sameCurrency),
    moneyRow('Вкупно за враќање', results.map(({ total }) => total), sameCurrency),
    moneyRow('Вкупна камата', results.map(({ interest }) => interest), sameCurrency),
  ];
}

function grossInterest(deposit: Deposit, amount: number, months: number): MoneyValue {
  if (deposit.isSightDeposit) {
    return { value: null, text: 'Нема рок на орочување' };
  }
  if (deposit.termMonths === null) {
    return { value: null, text: NO_DATA };
  }
  if (deposit.termMonths !== months) {
    return { value: null, text: `Важи само за ${formatMonths(deposit.termMonths)}` };
  }
  const { summary, isBelowMinimum } = calculateSavings(deposit, amount);
  if (isBelowMinimum) {
    return { value: null, text: 'Под минималниот износ' };
  }
  return summary === null
    ? { value: null, text: NO_DATA }
    : { value: summary.interest, text: formatMoney(summary.interest, deposit.currency) };
}

export function depositResultRows(
  deposits: readonly Deposit[],
  input: CompareInput,
): CompareRow[] {
  const { amount, months } = input;
  if (amount === null || months === null) {
    return [];
  }
  return [
    moneyRow(
      'Бруто камата',
      deposits.map((deposit) => grossInterest(deposit, amount, months)),
      !hasMixedCurrencies(deposits),
    ),
  ];
}
