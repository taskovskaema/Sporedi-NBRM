import {
  mapBank,
  mapBanks,
  mapCurrencies,
  mapDepositDeadlines,
  mapDeposits,
  mapIncomeTypes,
  mapInterestRateTypes,
  mapLoanDeadlines,
  mapLoans,
  mapLoanTypes,
} from '@/api/mappers';
import { ApiError } from '@/api/parse';

import bankFixture from './fixtures/bank.json';
import bankByIdFixture from './fixtures/bankById.json';
import currencyFixture from './fixtures/currency.json';
import depositFixture from './fixtures/deposit.json';
import depositDeadlineFixture from './fixtures/depositDeadlineMonths.json';
import incomeTypeFixture from './fixtures/incomeType.json';
import rateTypeFixture from './fixtures/interestRateType.json';
import loanFixture from './fixtures/loan.json';
import loanDeadlineFixture from './fixtures/loanDeadlineMonths.json';
import loanTypeFixture from './fixtures/loanType.json';

const envelope = (...rows: object[]) => ({ isSuccess: true, data: rows });

describe('bank mappers', () => {
  it('keeps every institution', () => {
    expect(mapBanks(bankFixture)).toHaveLength(bankFixture.data.length);
  });

  it('never lets a staff e-mail field through', () => {
    expect(JSON.stringify(bankFixture)).toContain('notifyOnEmails');
    expect(JSON.stringify(bankByIdFixture)).toContain('notifyOnEmailList');
    const output = JSON.stringify([...mapBanks(bankFixture), mapBank(bankByIdFixture)]);
    expect(output).not.toMatch(/email/i);
    expect(output).not.toContain('@');
  });

  it('exposes only the allowed fields', () => {
    const allowed = [
      'depositsUrl',
      'id',
      'isActive',
      'loansUrl',
      'name',
      'shortName',
      'websiteUrl',
    ];
    for (const bank of [...mapBanks(bankFixture), mapBank(bankByIdFixture)]) {
      expect(Object.keys(bank).sort()).toEqual(allowed);
    }
  });
});

describe('lookup mappers', () => {
  it('maps currencies', () => {
    expect(mapCurrencies(currencyFixture).map(({ id, iso }) => [id, iso])).toEqual([
      [1, 'MKD'],
      [2, 'EUR'],
      [4, 'USD'],
    ]);
  });

  it('maps interest rate types including the API typo', () => {
    expect(mapInterestRateTypes(rateTypeFixture).map(({ id, name }) => [id, name])).toEqual([
      [1, 'Фиксна'],
      [2, 'Варијабилна'],
      [3, 'Комбинирана'],
    ]);
  });

  it('maps loan types and income types', () => {
    expect(mapLoanTypes(loanTypeFixture).map(({ id }) => id)).toEqual([1, 2, 3, 4]);
    expect(mapIncomeTypes(incomeTypeFixture).map(({ name }) => name)).toEqual([
      'Банката',
      'Друга банка',
    ]);
  });

  it('reads the double nested deadlines', () => {
    expect(mapLoanDeadlines(loanDeadlineFixture)).toEqual(
      loanDeadlineFixture.data.data.map(({ deadlineMonths }) => deadlineMonths),
    );
    expect(mapDepositDeadlines(depositDeadlineFixture)).toEqual(
      depositDeadlineFixture.data.data.map(({ deadlineMonths }) => deadlineMonths),
    );
  });
});

describe('loan mapper', () => {
  const loans = mapLoans(loanFixture);

  it('keeps every row', () => {
    expect(loans).toHaveLength(loanFixture.data.length);
  });

  it('maps every field of every row', () => {
    loans.forEach((loan, index) => {
      const raw = loanFixture.data[index]!;
      expect(loan).toMatchObject({
        id: raw.loanId,
        bankName: raw.bankDescription,
        incomeSource: raw.incomeTypeDescription,
        rateType: raw.interesetRateTypeDescription,
        hasCurrencyClause: raw.foreignExchangeClause,
        loanType: raw.loanTypeDescription,
        isSecured: raw.isLoanSecured,
        currency: raw.currencyDescription,
        maxAmount: raw.maxAmount,
        maxTermMonths: raw.deadlineMonths,
        nominalRate: raw.nominalInterestRate,
        totalCostRate: raw.totalCostRate,
        details: raw.additionalData.trim(),
        timestamp: raw.timestamp,
      });
    });
  });

  it('turns missing or unparseable values into null and keeps the row', () => {
    const [loan] = mapLoans(envelope({ loanId: 7, maxAmount: 0, nominalInterestRate: 'n/a' }));
    expect(loan).toMatchObject({
      id: 7,
      bankName: null,
      maxAmount: null,
      nominalRate: null,
      totalCostRate: null,
      details: null,
      url: null,
      hasCurrencyClause: null,
    });
  });
});

describe('deposit mapper', () => {
  const deposits = mapDeposits(depositFixture);

  it('keeps every row and reads the depozitId typo', () => {
    expect(deposits.map(({ id }) => id)).toEqual(
      depositFixture.data.map(({ depozitId }) => depozitId),
    );
  });

  it('maps every field of every row', () => {
    deposits.forEach((deposit, index) => {
      const raw = depositFixture.data[index]!;
      expect(deposit).toMatchObject({
        bankName: raw.bankDescription,
        rateType: raw.interesetRateTypeDescription,
        currency: raw.currencyDescription,
        minAmount: raw.maxAmount === 0 ? null : raw.maxAmount,
        termMonths: raw.deadlineMonths === 0 ? null : raw.deadlineMonths,
        isSightDeposit: raw.isSightDeposit,
        nominalRate: raw.nominalInterestRate,
        timestamp: raw.timestamp,
      });
    });
  });

  it('accepts only real links', () => {
    for (const { url } of deposits) {
      expect(url === null || /^https?:\/\/[\x21-\x7e]+$/.test(url)).toBe(true);
    }
    expect(mapDeposits(envelope({ urlDeposit: 'Промотивен депозит' }))[0]?.url).toBeNull();
  });
});

describe('envelope handling', () => {
  it.each([null, 'text', {}, { isSuccess: false, data: [] }, { isSuccess: true, data: {} }])(
    'rejects %j',
    (payload) => {
      expect(() => mapLoans(payload)).toThrow(ApiError);
    },
  );
});
