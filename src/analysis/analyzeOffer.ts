import type { Deposit, Loan, Offer } from '@/api/types';
import type { IconName } from '@/components/AppIcon';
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
  fixed: ['Фиксна', 'Комбинирана'],
  variable: ['Варијабилна', 'Комбинирана'],
};

function rateItem(offer: Offer, kind: RateKind): AnalysisItem {
  const { rateType } = offer;
  const applies = rateType !== null && rateTypesByKind[kind].includes(rateType);
  return {
    title: kind === 'fixed' ? 'Фиксна камата' : 'Променлива камата',
    icon: kind === 'fixed' ? 'fixedRate' : 'savings',
    field: applies ? { name: 'Тип на каматна стапка', value: rateType } : null,
    quotes: findSentences(offer.details, kind === 'fixed' ? FIXED : VARIABLE),
  };
}

const booleanField = (name: string, value: boolean | null) =>
  value === null ? null : { name, value: yesNo(value) };

function analyzeLoan(loan: Loan): AnalysisItem[] {
  const { details } = loan;
  return [
    rateItem(loan, 'fixed'),
    rateItem(loan, 'variable'),
    {
      title: 'Осигурување',
      icon: 'insurance',
      field: null,
      quotes: findSentences(details, INSURANCE),
    },
    {
      title: 'Обезбедување / Хипотека',
      icon: 'home',
      field: booleanField('Обезбеден', loan.isSecured),
      quotes: findSentences(details, SECURITY),
    },
    {
      title: 'Предвремена отплата',
      icon: 'calendar',
      field: null,
      quotes: findSentences(details, EARLY_REPAYMENT),
    },
    { title: 'Провизии', icon: 'fees', field: null, quotes: findSentences(details, FEES) },
    {
      title: 'Валутна клаузула',
      icon: 'exchange',
      field: booleanField('Валутна клаузула', loan.hasCurrencyClause),
      quotes: findSentences(details, CURRENCY_CLAUSE),
    },
    {
      title: 'Плата во банката',
      icon: 'bank',
      field: loan.incomeSource ? { name: 'Примања во', value: loan.incomeSource } : null,
      quotes: findSentences(details, SALARY),
    },
  ];
}

function analyzeDeposit(deposit: Deposit): AnalysisItem[] {
  const { details } = deposit;
  return [
    rateItem(deposit, 'fixed'),
    rateItem(deposit, 'variable'),
    {
      title: 'Исплата на камата',
      icon: 'deposits',
      field: null,
      quotes: findSentences(details, INTEREST_PAYOUT),
    },
    {
      title: 'Предвремено повлекување',
      icon: 'calendar',
      field: null,
      quotes: findSentences(details, EARLY_REPAYMENT),
    },
    {
      title: 'Дополнителни уплати',
      icon: 'coins',
      field: null,
      quotes: findSentences(details, EXTRA_PAYMENTS),
    },
    { title: 'Провизии', icon: 'fees', field: null, quotes: findSentences(details, FEES) },
  ];
}

export const analyzeOffer = (offer: Offer): AnalysisItem[] =>
  offer.kind === 'loan' ? analyzeLoan(offer) : analyzeDeposit(offer);

export function costDifference({ nominalRate, totalCostRate }: Loan): number | null {
  return nominalRate === null || totalCostRate === null ? null : totalCostRate - nominalRate;
}
