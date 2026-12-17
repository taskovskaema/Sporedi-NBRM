import { useState } from 'react';
import { Keyboard, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';

import { useDepositDeadlines, useDeposits } from '@/api/hooks';
import type { Deposit } from '@/api/types';
import { useOfferCalculations } from '@/calculators/OfferCalculationsProvider';
import { AppIcon } from '@/components/AppIcon';
import { AppText } from '@/components/AppText';
import { BottomSheet } from '@/components/BottomSheet';
import { Button } from '@/components/Button';
import { DetailRow } from '@/components/DetailRow';
import type { DepositSummary } from '@/finance/deposit';
import { formatMoney, formatMonths, formatRate } from '@/format/format';
import { Term } from '@/glossary/Term';
import { useTexts, type Texts } from '@/i18n/language';
import { DepositFilterSheet } from '@/offers/DepositFilterSheet';
import {
  countDepositFilters,
  currencyOptions,
  depositEstimate,
  depositTermOptions,
  emptyDepositFilters,
  filterDeposits,
  parseDigits,
  preferredCurrency,
  SIGHT_TERM,
  sortDeposits,
  type DepositFilters,
  type DepositSort,
} from '@/offers/filters';
import { AmountField } from '@/offers/list/AmountField';
import { CurrencySwitch } from '@/offers/list/CurrencySwitch';
import { FilterChips, type ActiveFilter } from '@/offers/list/FilterChips';
import { OffersHeading } from '@/offers/list/OffersHeading';
import { PickerSheet } from '@/offers/list/PickerSheet';
import { SelectButton } from '@/offers/list/SelectButton';
import { OfferList } from '@/offers/OfferList';
import { useSaved } from '@/saved/SavedProvider';
import { colors, minTouchSize, radius, spacing, useLargeText } from '@/theme';

const PAGE_SIZE = 20;
const STACK_WIDTH = 360;
const ALL_TERMS = -1;

type Sheet = 'category' | 'filters' | 'sort' | 'term' | null;
type Category = 'all' | 'saved';
type Applied = { amount: number | null; termMonths: number | null };
type EstimateDetail = { deposit: Deposit; amount: number; summary: DepositSummary };

const termLabel = (months: number | null, t: Texts): string => {
  if (months === null) {
    return t.allTerms;
  }
  return months === SIGHT_TERM ? t.sightDepositShort : formatMonths(months, t);
};

export default function DepositsScreen() {
  const t = useTexts();
  const feed = useDeposits();
  const { data: deadlines = [] } = useDepositDeadlines();
  const { isSaved } = useSaved();
  const calculations = useOfferCalculations();
  const largeText = useLargeText();
  const { width } = useWindowDimensions();
  const stacked = largeText || width < STACK_WIDTH;

  const [chosenCurrency, setChosenCurrency] = useState<string | null>(null);
  const [category, setCategory] = useState<Category>('all');
  const [amountDigits, setAmountDigits] = useState('');
  const [termMonths, setTermMonths] = useState<number | null>(null);
  const [applied, setApplied] = useState<Applied | null>(null);
  const [showError, setShowError] = useState(false);
  const [filters, setFilters] = useState<DepositFilters>(emptyDepositFilters);
  const [sort, setSort] = useState<DepositSort>('highestRate');
  const [limit, setLimit] = useState(PAGE_SIZE);
  const [sheet, setSheet] = useState<Sheet>(null);
  const [detail, setDetail] = useState<EstimateDetail | null>(null);

  const deposits = feed.data ?? [];
  const currencies = currencyOptions(deposits);
  const currency =
    chosenCurrency !== null && currencies.includes(chosenCurrency)
      ? chosenCurrency
      : (preferredCurrency(currencies, false) ?? '');
  const termOptions = depositTermOptions(deadlines, deposits, currency);
  const amount = parseDigits(amountDigits);
  const amountInvalid = amountDigits !== '' && amount === null;

  const matching = sortDeposits(
    filterDeposits(
      deposits,
      {
        currency,
        savedOnly: category === 'saved',
        amount: applied?.amount ?? null,
        termMonths: applied?.termMonths ?? null,
      },
      filters,
      isSaved,
    ),
    sort,
  );
  const shown = matching.slice(0, limit);

  const sortOptions: { key: DepositSort; label: string }[] = [
    { key: 'highestRate', label: t.sortHighestRate },
    { key: 'lowestMinimum', label: t.sortLowestMinimum },
    { key: 'shortestTerm', label: t.sortShortestTerm },
  ];
  const sortLabel = sortOptions.find(({ key }) => key === sort)?.label ?? '';
  const categoryOptions: { key: Category; label: string }[] = [
    { key: 'all', label: t.allDeposits },
    { key: 'saved', label: t.savedCategory },
  ];

  const resetPaging = () => setLimit(PAGE_SIZE);

  const clearMain = () => {
    setAmountDigits('');
    setTermMonths(null);
    setApplied(null);
    setShowError(false);
    resetPaging();
  };

  const chooseCurrency = (code: string) => {
    if (code !== currency) {
      setChosenCurrency(code);
      clearMain();
    }
  };

  const applyMain = () => {
    Keyboard.dismiss();
    if (amountInvalid) {
      setShowError(true);
      return;
    }
    setApplied({ amount, termMonths });
    resetPaging();
  };

  const changeFilters = (next: DepositFilters) => {
    setFilters(next);
    resetPaging();
  };

  const estimateFor = (deposit: Deposit): EstimateDetail | null => {
    if (applied === null || applied.amount === null) {
      return null;
    }
    const summary = depositEstimate(deposit, applied.amount, applied.termMonths);
    return summary === null ? null : { deposit, amount: applied.amount, summary };
  };

  const activeFilters: ActiveFilter[] = [
    ...(filters.rateType === null
      ? []
      : [{ key: 'rateType', label: t.rateChip(filters.rateType), onRemove: () => changeFilters({ ...filters, rateType: null }) }]),
    ...filters.banks.map((bank) => ({
      key: `bank:${bank}`,
      label: bank,
      onRemove: () => changeFilters({ ...filters, banks: filters.banks.filter((item) => item !== bank) }),
    })),
  ];
  const filterCount = countDepositFilters(filters);
  const anyEstimate = shown.some((deposit) => estimateFor(deposit) !== null);

  const header = (
    <View style={styles.header}>
      {currencies.length > 0 ? (
        <CurrencySwitch options={currencies} value={currency} onChange={chooseCurrency} />
      ) : null}
      <View style={styles.actions}>
        <SelectButton
          grow
          label={categoryOptions.find(({ key }) => key === category)?.label ?? t.allDeposits}
          accessibilityLabel={t.chooseCategory}
          trailingIcon="chevronDown"
          onPress={() => setSheet('category')}
        />
        <SelectButton
          label={filterCount > 0 ? t.filtersCount(filterCount) : t.filters}
          leadingIcon="filter"
          onPress={() => {
            Keyboard.dismiss();
            setSheet('filters');
          }}
        />
      </View>

      <View style={[styles.fields, stacked && styles.stackedFields]}>
        <View style={styles.field}>
          <AmountField
            label={t.depositAmount}
            digits={amountDigits}
            currency={currency}
            onChange={(digits) => {
              setAmountDigits(digits);
              setApplied(null);
              setShowError(false);
            }}
          />
        </View>
        <View style={styles.field}>
          <Term variant="label">{t.depositTermTitle}</Term>
          <SelectButton
            grow
            label={termLabel(termMonths, t)}
            accessibilityLabel={t.depositTermTitle}
            trailingIcon="chevronDown"
            onPress={() => {
              Keyboard.dismiss();
              setSheet('term');
            }}
          />
        </View>
      </View>

      {showError && amountInvalid ? (
        <AppText variant="caption" accessibilityRole="alert">
          {t.enterAmount}
        </AppText>
      ) : null}

      <View style={styles.applyRow}>
        <View style={styles.apply}>
          <Button title={t.showOffers} onPress={applyMain} />
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t.clearInputs}
          onPress={clearMain}
          style={({ pressed }) => [styles.clear, pressed && styles.clearPressed]}>
          <AppIcon name="close" size={22} color={colors.navy} />
        </Pressable>
      </View>
      {applied === null || applied.amount === null ? null : (
        <AppText variant="caption" muted>
          {`${t.depositAmount}: ${formatMoney(applied.amount, currency, t, 0)}. ${t.amountAppliedNote}`}
        </AppText>
      )}

      <FilterChips
        filters={activeFilters}
        onClearAll={() => changeFilters(emptyDepositFilters)}
      />

      <OffersHeading
        count={feed.dataUpdatedAt > 0 ? matching.length : null}
        sortLabel={sortLabel}
        onSort={() => setSheet('sort')}
        updatedAt={feed.dataUpdatedAt}
        isOffline={feed.isError}
      />
    </View>
  );

  const footer = (
    <View style={styles.footer}>
      {matching.length > shown.length ? (
        <>
          <AppText variant="caption" muted style={styles.centered}>
            {t.shownOfTotal(shown.length, matching.length)}
          </AppText>
          <Button
            title={t.showMoreOffers}
            icon="chevronDown"
            variant="secondary"
            onPress={() => setLimit(limit + PAGE_SIZE)}
          />
        </>
      ) : null}
      {anyEstimate ? (
        <AppText variant="caption" muted>
          {t.grossNotice}
        </AppText>
      ) : null}
    </View>
  );

  return (
    <>
      <OfferList
        feed={feed}
        offers={shown}
        header={header}
        footer={footer}
        emptyTitle={category === 'saved' ? t.noSavedInList : undefined}
        onOpen={(deposit) => calculations.carryDeposit(deposit, { currency, amount, termMonths })}
        onClearFilters={() => {
          changeFilters(emptyDepositFilters);
          clearMain();
        }}
        renderExtra={(deposit) => {
          const estimate = estimateFor(deposit);
          if (estimate === null) {
            return null;
          }
          return (
            <View style={styles.estimate}>
              <View style={styles.estimateText}>
                <AppText variant="caption" muted>
                  {t.estimatedInterest}
                </AppText>
                <AppText variant="title" color="navy">
                  {formatMoney(estimate.summary.interest, deposit.currency, t)}
                </AppText>
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t.estimateInfo}
                onPress={() => setDetail(estimate)}
                style={styles.info}>
                <AppIcon name="info" size={22} color={colors.navy} />
              </Pressable>
            </View>
          );
        }}
      />
      <PickerSheet
        visible={sheet === 'category'}
        title={t.deposits}
        options={categoryOptions}
        selected={category}
        onSelect={(key) => {
          setCategory(key);
          resetPaging();
        }}
        onClose={() => setSheet(null)}
      />
      <PickerSheet
        visible={sheet === 'term'}
        title={t.depositTermTitle}
        options={[ALL_TERMS, ...termOptions].map((months) => ({
          key: months,
          label: termLabel(months === ALL_TERMS ? null : months, t),
        }))}
        selected={termMonths ?? ALL_TERMS}
        onSelect={(months) => {
          setTermMonths(months === ALL_TERMS ? null : months);
          setApplied(null);
        }}
        onClose={() => setSheet(null)}
      />
      <PickerSheet
        visible={sheet === 'sort'}
        title={t.sortOffersTitle}
        options={sortOptions}
        selected={sort}
        onSelect={(key) => {
          setSort(key);
          resetPaging();
        }}
        onClose={() => setSheet(null)}
      />
      <DepositFilterSheet
        visible={sheet === 'filters'}
        filters={filters}
        resultCount={matching.length}
        onChange={changeFilters}
        onClose={() => setSheet(null)}
      />
      <BottomSheet
        visible={detail !== null}
        title={t.estimatedInterest}
        onClose={() => setDetail(null)}
        footer={<Button title={t.close} onPress={() => setDetail(null)} />}>
        {detail === null ? null : (
          <>
            <AppText>{t.estimateExplanation}</AppText>
            <View style={styles.rows}>
              <DetailRow label={t.depositAmount} value={formatMoney(detail.amount, detail.deposit.currency, t)} />
              <DetailRow label={t.nominalRate} value={formatRate(detail.deposit.nominalRate, t)} />
              <DetailRow label={t.depositTerm} value={formatMonths(detail.deposit.termMonths, t)} />
              <DetailRow
                label={t.grossInterest}
                value={formatMoney(detail.summary.interest, detail.deposit.currency, t)}
                strong
              />
              <DetailRow
                label={t.grossPayout}
                value={formatMoney(detail.summary.payout, detail.deposit.currency, t)}
                strong
              />
            </View>
            <AppText variant="caption" muted>
              {t.grossNotice}
            </AppText>
          </>
        )}
      </BottomSheet>
    </>
  );
}

const styles = StyleSheet.create({
  header: { gap: spacing.md, paddingBottom: spacing.sm },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  fields: { flexDirection: 'row', gap: spacing.md },
  stackedFields: { flexDirection: 'column' },
  field: { flex: 1, minWidth: 0, gap: spacing.xs },
  applyRow: { flexDirection: 'row', gap: spacing.sm, alignItems: 'stretch' },
  apply: { flex: 1 },
  clear: {
    width: minTouchSize,
    minHeight: minTouchSize,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
    backgroundColor: colors.bgLight,
  },
  clearPressed: { backgroundColor: colors.border },
  footer: { gap: spacing.sm },
  centered: { textAlign: 'center' },
  estimate: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.bgLight,
  },
  estimateText: { flex: 1, gap: 2 },
  info: {
    width: minTouchSize,
    height: minTouchSize,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rows: { gap: spacing.xs },
});
