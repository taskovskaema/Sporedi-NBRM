import { publishedRateTypes } from '@/api/rateTypes';
import type { Deposit, Loan, Offer } from '@/api/types';
import type { IconName } from '@/components/AppIcon';
import type { Texts } from '@/i18n/language';
import { yesNo } from '@/offers/labels';
import { findSentences } from '@/text/sentences';

export type AnalysisItem = {
  title: string;
  icon: IconName;
  field: { name: string; value: string } | null;
  quotes: string[];
};

type RateKind = 'fixed' | 'variable';

const FIXED = /(?<!не)фиксна/i;
const VARIABLE = /потоа|(?<!не)променлив|варијабилн|НРКС|ЕУРИБОР|EURIBOR/i;
const INSURANCE = /осигурув|полиса/i;
const SECURITY = /хипотек|залог|меница|жирант|солемниз|обезбеден|обезбедување|административна забрана/i;
const EARLY_REPAYMENT = /предвремен|превремен/i;
const FEES = /провизи|трошок|трошоци|надомест/i;
const CURRENCY_CLAUSE = /(валутна|девизна) клаузула/i;
const SALARY = /примател|примаат|со плата|плата\s*\/\s*пензија/i;
const INTEREST_PAYOUT = /исплата на камата|исплатата на камата|припис|месечна исплата|рочна исплата/i;
const EXTRA_PAYMENTS = /дополнител[а-ш]* уплат/i;

const rateTypesByKind: Readonly<Record<RateKind, readonly string[]>> = {
  fixed: [publishedRateTypes.fixed, publishedRateTypes.combined],
  variable: [publishedRateTypes.variable, publishedRateTypes.combined],
};

function rateItem(offer: Offer, kind: RateKind, t: Texts): AnalysisItem {
  const { rateType } = offer;
  const applies = rateType !== null && rateTypesByKind[kind].includes(rateType);
  return {
    title: kind === 'fixed' ? t.fixedInterest : t.variableInterest,
    icon: kind === 'fixed' ? 'fixedRate' : 'savings',
    field: applies ? { name: t.rateType, value: rateType } : null,
    quotes: findSentences(offer.details, kind === 'fixed' ? FIXED : VARIABLE),
  };
}

const booleanField = (name: string, value: boolean | null, t: Texts) =>
  value === null ? null : { name, value: yesNo(value, t) };

function analyzeLoan(loan: Loan, t: Texts): AnalysisItem[] {
  const { details } = loan;
  return [
    rateItem(loan, 'fixed', t),
    rateItem(loan, 'variable', t),
    {
      title: t.insurance,
      icon: 'insurance',
      field: null,
      quotes: findSentences(details, INSURANCE),
    },
    {
      title: t.security,
      icon: 'home',
      field: booleanField(t.secured, loan.isSecured, t),
      quotes: findSentences(details, SECURITY),
    },
    {
      title: t.earlyRepayment,
      icon: 'calendar',
      field: null,
      quotes: findSentences(details, EARLY_REPAYMENT),
    },
    { title: t.fees, icon: 'fees', field: null, quotes: findSentences(details, FEES) },
    {
      title: t.currencyClause,
      icon: 'exchange',
      field: booleanField(t.currencyClause, loan.hasCurrencyClause, t),
      quotes: findSentences(details, CURRENCY_CLAUSE),
    },
    {
      title: t.salaryInBank,
      icon: 'bank',
      field: loan.incomeSource ? { name: t.incomeSource, value: loan.incomeSource } : null,
      quotes: findSentences(details, SALARY),
    },
  ];
}

function analyzeDeposit(deposit: Deposit, t: Texts): AnalysisItem[] {
  const { details } = deposit;
  return [
    rateItem(deposit, 'fixed', t),
    rateItem(deposit, 'variable', t),
    {
      title: t.interestPayout,
      icon: 'deposits',
      field: null,
      quotes: findSentences(details, INTEREST_PAYOUT),
    },
    {
      title: t.earlyWithdrawal,
      icon: 'calendar',
      field: null,
      quotes: findSentences(details, EARLY_REPAYMENT),
    },
    {
      title: t.extraPayments,
      icon: 'coins',
      field: null,
      quotes: findSentences(details, EXTRA_PAYMENTS),
    },
    { title: t.fees, icon: 'fees', field: null, quotes: findSentences(details, FEES) },
  ];
}

export const analyzeOffer = (offer: Offer, t: Texts): AnalysisItem[] =>
  offer.kind === 'loan' ? analyzeLoan(offer, t) : analyzeDeposit(offer, t);

export function costDifference({ nominalRate, totalCostRate }: Loan): number | null {
  return nominalRate === null || totalCostRate === null ? null : totalCostRate - nominalRate;
}
