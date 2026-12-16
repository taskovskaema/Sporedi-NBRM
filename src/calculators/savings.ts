import type { Deposit } from '@/api/types';
import { summarizeDeposit, type DepositSummary } from '@/finance/deposit';

export const GROSS_LABEL =
  'Бруто износ, пред евентуален данок и надоместоци; точниот износ го пресметува банката.';

export type SavingsResult = {
  deposit: Deposit;
  summary: DepositSummary | null;
  isBelowMinimum: boolean;
};

export function calculateSavings(deposit: Deposit, amount: number): SavingsResult {
  const isBelowMinimum = deposit.minAmount !== null && amount < deposit.minAmount;
  const canCalculate =
    !isBelowMinimum && deposit.nominalRate !== null && deposit.termMonths !== null;
  return {
    deposit,
    isBelowMinimum,
    summary: canCalculate
      ? summarizeDeposit({
          principal: amount,
          annualRate: deposit.nominalRate ?? Number.NaN,
          months: deposit.termMonths ?? Number.NaN,
        })
      : null,
  };
}

export function rankSavings(
  deposits: readonly Deposit[],
  amount: number,
  currency: string | null,
  termMonths: number | null,
): SavingsResult[] {
  return deposits
    .filter((deposit) => deposit.currency === currency && deposit.termMonths === termMonths)
    .map((deposit) => calculateSavings(deposit, amount))
    .sort(
      (first, second) => (second.summary?.interest ?? -1) - (first.summary?.interest ?? -1),
    );
}
