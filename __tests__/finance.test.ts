import { summarizeDeposit } from '@/finance/deposit';
import { amortizationSchedule, maxPrincipal, monthlyPayment, summarizeLoan } from '@/finance/loan';

describe('loan annuity reference values', () => {
  it.each([
    [300000, 5.5, 84, '4311.01', '362125.07', '62125.07'],
    [1500000, 5.5, 120, '16278.94', '1953473.00', '453473.00'],
    [3000000, 4.5, 84, '41700.48', '3502840.65', '502840.65'],
    [100000, 0, 12, '8333.33', '100000.00', '0.00'],
  ])('P %d, a %d, n %d', (principal, annualRate, months, payment, total, interest) => {
    const summary = summarizeLoan({ principal, annualRate, months });
    expect(summary?.monthlyPayment.toFixed(2)).toBe(payment);
    expect(summary?.totalPaid.toFixed(2)).toBe(total);
    expect(summary?.totalInterest.toFixed(2)).toBe(interest);
  });
});

describe('loan edge cases', () => {
  it('repays everything with one month of interest when n = 1', () => {
    expect(monthlyPayment({ principal: 1200, annualRate: 12, months: 1 })).toBeCloseTo(1212, 8);
  });

  it('handles huge amounts', () => {
    const summary = summarizeLoan({ principal: 1e12, annualRate: 5, months: 360 });
    expect(summary?.totalPaid).toBeGreaterThan(1e12);
  });

  it.each([
    [0, 5, 12],
    [-1, 5, 12],
    [1000, -1, 12],
    [1000, 5, 0],
    [1000, 5, 1.5],
    [Number.NaN, 5, 12],
    [1000, Number.POSITIVE_INFINITY, 12],
    [1000, 5, Number.NaN],
  ])('rejects P %d, a %d, n %d', (principal, annualRate, months) => {
    const terms = { principal, annualRate, months };
    expect(monthlyPayment(terms)).toBeNull();
    expect(summarizeLoan(terms)).toBeNull();
    expect(amortizationSchedule(terms)).toEqual([]);
    expect(maxPrincipal(principal, annualRate, months)).toBeNull();
  });

  it('returns null when the result is not finite', () => {
    expect(monthlyPayment({ principal: 1e308, annualRate: 1e4, months: 1 })).toBeNull();
    expect(maxPrincipal(1e308, 0, 600)).toBeNull();
  });
});

describe('amortization schedule', () => {
  it.each([
    [300000, 5.5, 84],
    [3000000, 4.5, 84],
    [100000, 0, 12],
    [50000000, 8.5, 360],
    [1200, 12, 1],
  ])('ends at zero for P %d, a %d, n %d', (principal, annualRate, months) => {
    const rows = amortizationSchedule({ principal, annualRate, months });
    expect(rows).toHaveLength(months);
    expect(Math.abs(rows[months - 1]!.balance)).toBeLessThan(0.01);
    const repaid = rows.reduce((sum, row) => sum + row.principal, 0);
    expect(repaid).toBeCloseTo(principal, 2);
  });

  it('charges the first month on the full principal', () => {
    const [first] = amortizationSchedule({ principal: 300000, annualRate: 5.5, months: 84 });
    expect(first?.interest).toBeCloseTo(1375, 8);
    expect(first?.principal).toBeCloseTo(first!.payment - 1375, 8);
  });
});

describe('reverse loan calculation', () => {
  it('matches the reference value and round-trips', () => {
    const principal = maxPrincipal(5000, 5.5, 84)!;
    expect(principal.toFixed(2)).toBe('347946.08');
    expect(monthlyPayment({ principal, annualRate: 5.5, months: 84 })?.toFixed(2)).toBe('5000.00');
  });

  it('multiplies when the rate is zero', () => {
    expect(maxPrincipal(5000, 0, 12)).toBe(60000);
  });
});

describe('deposit simple interest', () => {
  it.each([
    [100000, 2.6, 36, '7800.00'],
    [100000, 1.1, 12, '1100.00'],
    [50000, 0.3, 3, '37.50'],
    [1000, 0, 12, '0.00'],
  ])('P %d, a %d, n %d', (principal, annualRate, months, interest) => {
    const summary = summarizeDeposit({ principal, annualRate, months });
    expect(summary?.interest.toFixed(2)).toBe(interest);
    expect(summary?.payout).toBeCloseTo(principal + Number(interest), 8);
  });

  it.each([
    [0, 1, 12],
    [1000, -1, 12],
    [1000, 1, 0],
    [Number.NaN, 1, 12],
    [1000, Number.NaN, 12],
    [1000, 1, 2.5],
  ])('rejects P %d, a %d, n %d', (principal, annualRate, months) => {
    expect(summarizeDeposit({ principal, annualRate, months })).toBeNull();
  });
});
