import type { Deposit } from '@/api/types';
import { summarizeDeposit, type DepositSummary } from '@/finance/deposit';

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
