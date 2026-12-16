export type LoanTerms = { principal: number; annualRate: number; months: number };

export type LoanSummary = { monthlyPayment: number; totalPaid: number; totalInterest: number };

export type AmortizationRow = {
  month: number;
  payment: number;
  interest: number;
  principal: number;
  balance: number;
};

const isValidRate = (annualRate: number) => Number.isFinite(annualRate) && annualRate >= 0;
const isValidAmount = (amount: number) => Number.isFinite(amount) && amount > 0;
const isValidTerm = (months: number) => Number.isInteger(months) && months >= 1;

const monthlyRate = (annualRate: number) => annualRate / 100 / 12;

const discountFactor = (rate: number, months: number) => 1 - (1 + rate) ** -months;

export function monthlyPayment({ principal, annualRate, months }: LoanTerms): number | null {
  if (!isValidAmount(principal) || !isValidRate(annualRate) || !isValidTerm(months)) {
    return null;
  }
  const rate = monthlyRate(annualRate);
  const payment =
    rate === 0 ? principal / months : (principal * rate) / discountFactor(rate, months);
  return Number.isFinite(payment) ? payment : null;
}

export function summarizeLoan(terms: LoanTerms): LoanSummary | null {
  const payment = monthlyPayment(terms);
  if (payment === null) {
    return null;
  }
  const totalPaid = payment * terms.months;
  return { monthlyPayment: payment, totalPaid, totalInterest: totalPaid - terms.principal };
}

export function amortizationSchedule(terms: LoanTerms): AmortizationRow[] {
  const payment = monthlyPayment(terms);
  if (payment === null) {
    return [];
  }
  const rate = monthlyRate(terms.annualRate);
  const rows: AmortizationRow[] = [];
  let balance = terms.principal;
  for (let month = 1; month <= terms.months; month += 1) {
    const interest = balance * rate;
    const principal = payment - interest;
    balance -= principal;
    rows.push({ month, payment, interest, principal, balance });
  }
  return rows;
}

export function maxPrincipal(
  payment: number,
  annualRate: number,
  months: number,
): number | null {
  if (!isValidAmount(payment) || !isValidRate(annualRate) || !isValidTerm(months)) {
    return null;
  }
  const rate = monthlyRate(annualRate);
  const principal =
    rate === 0 ? payment * months : (payment * discountFactor(rate, months)) / rate;
  return Number.isFinite(principal) ? principal : null;
}
