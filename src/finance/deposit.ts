export type DepositTerms = { principal: number; annualRate: number; months: number };

export type DepositSummary = { interest: number; payout: number };

export function summarizeDeposit(terms: DepositTerms): DepositSummary | null {
  const { principal, annualRate, months } = terms;
  const isValid =
    Number.isFinite(principal) &&
    principal > 0 &&
    Number.isFinite(annualRate) &&
    annualRate >= 0 &&
    Number.isInteger(months) &&
    months >= 1;
  if (!isValid) {
    return null;
  }
  const interest = ((principal * annualRate) / 100) * (months / 12);
  return { interest, payout: principal + interest };
}

export type DepositGoal = { interest: number; annualRate: number; months: number };

export function requiredPrincipal({ interest, annualRate, months }: DepositGoal): number | null {
  const isValid =
    Number.isFinite(interest) &&
    interest > 0 &&
    Number.isFinite(annualRate) &&
    annualRate > 0 &&
    Number.isInteger(months) &&
    months >= 1;
  if (!isValid) {
    return null;
  }
  const principal = interest / ((annualRate / 100) * (months / 12));
  return Number.isFinite(principal) ? principal : null;
}
