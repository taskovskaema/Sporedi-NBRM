import type { Offer } from '@/api/types';
import type { CalculationCheck } from '@/calculators/offerCalculation';
import { isIndicative } from '@/calculators/offerCalculation';
import { formatDataDate, formatDateTime, formatMoney, formatMonths, formatOfferAmount, formatRate } from '@/format/format';
import type { Texts } from '@/i18n/language';
import { offerDetailLines } from '@/offers/labels';

import { offerHeading } from './comparisons';
import type { ExportTable } from './exportTable';

export type ReadyCalculation = Extract<CalculationCheck, { status: 'ready' }>;

function calculationRows(offer: Offer, calculation: ReadyCalculation, t: Texts): ExportTable['rows'] {
  const indicative = offer.kind === 'loan' && isIndicative(offer);
  const money = (value: number) => formatMoney(value, calculation.currency, t);
  return [
    { label: t.loanAmount, cells: [formatOfferAmount(calculation.amount, calculation.currency, t)], changed: false },
    { label: t.repaymentTerm, cells: [formatMonths(calculation.months, t)], changed: false },
    {
      label: indicative ? t.initialPayment : t.monthlyPayment,
      cells: [money(calculation.summary.monthlyPayment)],
      changed: false,
    },
    { label: t.totalPaid, cells: [money(calculation.summary.totalPaid)], changed: false },
    { label: t.totalInterest, cells: [money(calculation.summary.totalInterest)], changed: false },
  ];
}

export function buildOfferExportTable(
  offer: Offer,
  calculation: ReadyCalculation | null,
  t: Texts,
  exportedAt: Date = new Date(),
): ExportTable {
  const heading = offerHeading(offer, t);
  const ownCalculation = calculation !== null && calculation.offerId === offer.id && offer.kind === 'loan';
  const indicative = offer.kind === 'loan' && isIndicative(offer);
  return {
    title: heading,
    kindLabel: offer.kind === 'loan' ? t.loans : t.deposits,
    infoLines: [
      t.exportedAt(formatDateTime(exportedAt.getTime())),
      `${t.dataDate}: ${formatDataDate(offer.timestamp, t)}`,
      ...(ownCalculation ? [t.calculationExportNote] : []),
      ...(ownCalculation && indicative ? [t.indicativeNotice] : []),
    ],
    header: [t.exportField, heading],
    rows: [
      { label: t.institution, cells: [offer.bankName ?? t.noData], changed: false },
      { label: t.nominalRate, cells: [formatRate(offer.nominalRate, t)], changed: false },
      ...offerDetailLines(offer, t).map(({ label, value }) => ({ label, cells: [value], changed: false })),
      { label: t.details, cells: [offer.details ?? t.noInformation], changed: false },
      { label: t.offerPage, cells: [offer.url ?? t.noData], changed: false },
      ...(ownCalculation ? calculationRows(offer, calculation, t) : []),
    ],
    source: t.exportSource,
    note: t.exportNote,
  };
}
