import type { Deposit, Loan, Offer } from '@/api/types';
import { depositFactRows, loanFactRows } from '@/compare/compareRows';
import { MAX_COMPARED, resolveCompared, toComparedOffer } from '@/compare/selection';
import { formatDataDate, formatDateTime } from '@/format/format';
import type { Texts } from '@/i18n/language';
import { cardTitle } from '@/offers/labels';

export type SavedComparison = {
  id: string;
  name: string;
  kind: Offer['kind'];
  savedAt: string;
  offers: Offer[];
};

export type ViewCell = { current: string | null; saved: string; changed: boolean };
export type ViewRow = { label: string; cells: ViewCell[]; changed: boolean };
export type ViewOffer = { snapshot: Offer; current: Offer | null; heading: string };
export type ComparisonView = { offers: ViewOffer[]; rows: ViewRow[]; savedAt: string | null };

export const MIN_COMPARED = 2;

export const canSaveComparison = (offers: readonly Offer[]): boolean =>
  offers.length >= MIN_COMPARED &&
  offers.length <= MAX_COMPARED &&
  offers.every(({ kind }) => kind === offers[0]?.kind);

export const defaultComparisonName = (offers: readonly Offer[], t: Texts): string =>
  offers.map(({ bankName }) => bankName ?? t.noData).join(' · ');

export function createComparison(
  offers: readonly Offer[],
  t: Texts,
  now: Date = new Date(),
): SavedComparison | null {
  const first = offers[0];
  if (!first || !canSaveComparison(offers)) {
    return null;
  }
  return {
    id: `${now.getTime().toString(36)}-${offers.map(({ id }) => id).join('-')}`,
    name: defaultComparisonName(offers, t),
    kind: first.kind,
    savedAt: now.toISOString(),
    offers: offers.map((offer) => ({ ...offer })),
  };
}

function uniqueId(list: readonly SavedComparison[], id: string): string {
  const taken = new Set(list.map((item) => item.id));
  let candidate = id;
  for (let copy = 2; taken.has(candidate); copy += 1) {
    candidate = `${id}-${copy}`;
  }
  return candidate;
}

export const addComparison = (
  list: readonly SavedComparison[],
  comparison: SavedComparison,
): SavedComparison[] => [{ ...comparison, id: uniqueId(list, comparison.id) }, ...list];

export const newestFirst = (list: readonly SavedComparison[]): SavedComparison[] =>
  [...list].sort((first, second) => Date.parse(second.savedAt) - Date.parse(first.savedAt));

export function renameComparison(
  list: readonly SavedComparison[],
  id: string,
  name: string,
): SavedComparison[] {
  const trimmed = name.trim();
  return list.map((item) => (item.id === id && trimmed !== '' ? { ...item, name: trimmed } : item));
}

export const deleteComparison = (list: readonly SavedComparison[], id: string): SavedComparison[] =>
  list.filter((item) => item.id !== id);

const isText = (value: unknown) => value === null || typeof value === 'string';
const isNumber = (value: unknown) => value === null || typeof value === 'number';
const isFlag = (value: unknown) => value === null || typeof value === 'boolean';

function isLoanSnapshot(value: Record<string, unknown>): boolean {
  return (
    ['bankName', 'incomeSource', 'rateType', 'loanType', 'currency', 'details', 'url', 'timestamp'].every(
      (key) => isText(value[key]),
    ) &&
    ['maxAmount', 'maxTermMonths', 'nominalRate', 'totalCostRate'].every((key) => isNumber(value[key])) &&
    isFlag(value.hasCurrencyClause) &&
    isFlag(value.isSecured)
  );
}

function isDepositSnapshot(value: Record<string, unknown>): boolean {
  return (
    ['bankName', 'rateType', 'currency', 'details', 'url', 'timestamp'].every((key) => isText(value[key])) &&
    ['minAmount', 'termMonths', 'nominalRate'].every((key) => isNumber(value[key])) &&
    typeof value.isSightDeposit === 'boolean'
  );
}

function isOfferSnapshot(value: unknown): value is Offer {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const record = value as Record<string, unknown>;
  if (typeof record.id !== 'number') {
    return false;
  }
  if (record.kind === 'loan') {
    return isLoanSnapshot(record);
  }
  return record.kind === 'deposit' && isDepositSnapshot(record);
}

function isSavedComparison(value: unknown): value is SavedComparison {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const item = value as Partial<SavedComparison>;
  return (
    typeof item.id === 'string' &&
    typeof item.name === 'string' &&
    (item.kind === 'loan' || item.kind === 'deposit') &&
    typeof item.savedAt === 'string' &&
    !Number.isNaN(Date.parse(item.savedAt)) &&
    Array.isArray(item.offers) &&
    item.offers.every(isOfferSnapshot) &&
    canSaveComparison(item.offers)
  );
}

export function parseComparisons(stored: string | null): SavedComparison[] {
  try {
    const value: unknown = JSON.parse(stored ?? '[]');
    return Array.isArray(value) ? value.filter(isSavedComparison) : [];
  } catch {
    return [];
  }
}

const factRows = (offers: readonly Offer[], t: Texts) =>
  offers[0]?.kind === 'loan'
    ? loanFactRows(offers as Loan[], t)
    : depositFactRows(offers as Deposit[], t);

const cellTexts = (offer: Offer, t: Texts): string[] =>
  factRows([offer], t).map(({ cells }) => cells[0]?.text ?? t.noData);

export const offerHeading = (offer: Offer, t: Texts): string =>
  `${offer.bankName ?? t.noData} – ${cardTitle(offer, t)}`;

export function viewComparison(
  snapshots: readonly Offer[],
  liveOffers: readonly Offer[],
  savedAt: string | null,
  t: Texts,
): ComparisonView {
  const current = resolveCompared(snapshots.map(toComparedOffer), liveOffers).map(({ offer }) => offer);
  const savedCells = snapshots.map((offer) => cellTexts(offer, t));
  const currentCells = current.map((offer) => (offer ? cellTexts(offer, t) : null));
  const labels = factRows(snapshots, t).map(({ label }) => label);
  const rows = labels.map((label, rowIndex) => {
    const cells = snapshots.map((_, offerIndex) => {
      const saved = savedCells[offerIndex]?.[rowIndex] ?? t.noData;
      const now = currentCells[offerIndex]?.[rowIndex] ?? null;
      const changed = savedAt !== null && now !== null && now !== saved && label !== t.dataDate;
      return { current: now, saved, changed };
    });
    return { label, cells, changed: cells.some(({ changed }) => changed) };
  });
  return {
    offers: snapshots.map((snapshot, index) => ({
      snapshot,
      current: current[index] ?? null,
      heading: offerHeading(current[index] ?? snapshot, t),
    })),
    rows,
    savedAt,
  };
}

export const liveView = (offers: readonly Offer[], t: Texts): ComparisonView =>
  viewComparison(offers, offers, null, t);

export const formatSavedAt = (savedAt: string): string => formatDateTime(Date.parse(savedAt));

export function cellText(cell: ViewCell, view: ComparisonView, offer: ViewOffer, t: Texts): string {
  const savedDate = view.savedAt === null ? '' : formatSavedAt(view.savedAt);
  if (cell.current === null) {
    return t.savedValueOnly(savedDate, cell.saved);
  }
  if (cell.changed) {
    const currentDate = formatDataDate(offer.current?.timestamp ?? null, t);
    return t.changedValue(cell.current, currentDate, savedDate, cell.saved);
  }
  return cell.current;
}
