import { useState } from 'react';
import { Keyboard, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';

import { useLoans, useLoanTypes } from '@/api/hooks';
import { useOfferCalculations } from '@/calculators/OfferCalculationsProvider';
import { AppIcon } from '@/components/AppIcon';
import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { formatMoney, formatMonths, formatNumber } from '@/format/format';
import { useTexts } from '@/i18n/language';
import { nameChoices } from '@/offers/filterChoices';
import {
  countLoanFilters,
  currencyOptions,
  emptyLoanFilters,
  filterLoans,
  HOUSING_LOAN_TYPE,
  loanFilterTerm,
  parseDigits,
  preferredCurrency,
  requiredLoan,
  sortLoans,
  type LoanCategory,
  type LoanFilters,
  type LoanSort,
} from '@/offers/filters';
import { LoanFilterSheet } from '@/offers/LoanFilterSheet';
import { AmountField } from '@/offers/list/AmountField';
import { CurrencySwitch } from '@/offers/list/CurrencySwitch';
import { FilterChips, type ActiveFilter } from '@/offers/list/FilterChips';
import { OffersHeading } from '@/offers/list/OffersHeading';
import { PickerSheet } from '@/offers/list/PickerSheet';
import { SelectButton } from '@/offers/list/SelectButton';
import { OfferList } from '@/offers/OfferList';
import { useSaved } from '@/saved/SavedProvider';
import { colors, minTouchSize, radius, spacing, useLargeText } from '@/theme';

const STACK_WIDTH = 360;

type Sheet = 'category' | 'filters' | 'sort' | null;

const categoryKey = (category: LoanCategory): string =>
  category.kind === 'type' ? `type:${category.loanType}` : category.kind;

export default function LoansScreen() {
  const t = useTexts();
  const feed = useLoans();
  const { data: loanTypes } = useLoanTypes();
  const { isSaved } = useSaved();
  const calculations = useOfferCalculations();
  const largeText = useLargeText();
  const { width } = useWindowDimensions();
  const stacked = largeText || width < STACK_WIDTH;

  const [chosenCurrency, setChosenCurrency] = useState<string | null>(null);
  const [category, setCategory] = useState<LoanCategory>({ kind: 'all' });
  const [amountDigits, setAmountDigits] = useState('');
  const [priceDigits, setPriceDigits] = useState('');
  const [ownDigits, setOwnDigits] = useState('');
  const [appliedAmount, setAppliedAmount] = useState<number | null>(null);
  const [showError, setShowError] = useState(false);
  const [filters, setFilters] = useState<LoanFilters>(emptyLoanFilters);
  const [sort, setSort] = useState<LoanSort>('totalCostRate');
  const [sheet, setSheet] = useState<Sheet>(null);

  const loans = feed.data ?? [];
  const currencies = currencyOptions(loans);
  const currency =
    chosenCurrency !== null && currencies.includes(chosenCurrency)
      ? chosenCurrency
      : (preferredCurrency(currencies, false) ?? '');
  const housing = category.kind === 'type' && category.loanType === HOUSING_LOAN_TYPE;
  const required = requiredLoan(priceDigits, ownDigits);
  const plainAmount = parseDigits(amountDigits);
  const plainInvalid = amountDigits !== '' && plainAmount === null;

  const offers = sortLoans(
    filterLoans(loans, { currency, category, amount: appliedAmount }, filters, isSaved),
    sort,
  );

  const sortOptions: { key: LoanSort; label: string }[] = [
    { key: 'totalCostRate', label: t.sortLowestTotalCost },
    { key: 'nominalRate', label: t.sortLowestNominal },
    { key: 'longestTerm', label: t.sortLongestTerm },
  ];
  const sortLabel = sortOptions.find(({ key }) => key === sort)?.label ?? '';

  const categoryOptions: { key: string; label: string; value: LoanCategory }[] = [
    { key: 'all', label: t.allLoans, value: { kind: 'all' } },
    ...nameChoices(loanTypes).map(({ value }) => ({
      key: `type:${value}`,
      label: value,
      value: { kind: 'type', loanType: value } as const,
    })),
    { key: 'saved', label: t.savedCategory, value: { kind: 'saved' } },
  ];
  const categoryLabel =
    categoryOptions.find(({ key }) => key === categoryKey(category))?.label ??
    (category.kind === 'type' ? category.loanType : t.allLoans);

  const clearMain = () => {
    setAmountDigits('');
    setPriceDigits('');
    setOwnDigits('');
    setAppliedAmount(null);
    setShowError(false);
  };

  const chooseCurrency = (code: string) => {
    if (code !== currency) {
      setChosenCurrency(code);
      clearMain();
    }
  };

  const chooseCategory = (key: string) => {
    const next = categoryOptions.find((option) => option.key === key)?.value ?? { kind: 'all' };
    if (categoryKey(next) === categoryKey(category)) {
      return;
    }
    clearMain();
    setCategory(next);
    const nextHousing = next.kind === 'type' && next.loanType === HOUSING_LOAN_TYPE;
    setChosenCurrency(preferredCurrency(currencies, nextHousing));
  };

  const mainError = (() => {
    if (housing) {
      if (required.status !== 'error') {
        return null;
      }
      return {
        priceMissing: t.priceMissing,
        invalidAmounts: t.invalidAmounts,
        contributionTooHigh: t.contributionTooHigh,
      }[required.error];
    }
    return showError && plainInvalid ? t.enterAmount : null;
  })();

  const applyMain = () => {
    Keyboard.dismiss();
    if (housing) {
      if (required.status === 'error') {
        return;
      }
      setAppliedAmount(required.status === 'ready' ? required.amount : null);
      return;
    }
    if (plainInvalid) {
      setShowError(true);
      return;
    }
    setAppliedAmount(plainAmount);
  };

  const enteredAmount = housing ? (required.status === 'ready' ? required.amount : null) : plainAmount;

  const yesNo = (value: boolean) => (value ? t.yes : t.no);
  const term = loanFilterTerm(filters);
  const activeFilters: ActiveFilter[] = [
    ...(term === null
      ? []
      : [{ key: 'term', label: formatMonths(term, t), onRemove: () => setFilters({ ...filters, termText: '' }) }]),
    ...(filters.rateType === null
      ? []
      : [{ key: 'rateType', label: t.rateChip(filters.rateType), onRemove: () => setFilters({ ...filters, rateType: null }) }]),
    ...filters.banks.map((bank) => ({
      key: `bank:${bank}`,
      label: bank,
      onRemove: () => setFilters({ ...filters, banks: filters.banks.filter((item) => item !== bank) }),
    })),
    ...(filters.incomeSource === null
      ? []
      : [
          {
            key: 'income',
            label: t.incomeSourceBadge(filters.incomeSource),
            onRemove: () => setFilters({ ...filters, incomeSource: null }),
          },
        ]),
    ...(filters.isSecured === null
      ? []
      : [
          {
            key: 'secured',
            label: t.securedChip(yesNo(filters.isSecured)),
            onRemove: () => setFilters({ ...filters, isSecured: null }),
          },
        ]),
    ...(filters.hasCurrencyClause === null
      ? []
      : [
          {
            key: 'clause',
            label: t.currencyClauseChip(yesNo(filters.hasCurrencyClause)),
            onRemove: () => setFilters({ ...filters, hasCurrencyClause: null }),
          },
        ]),
  ];
  const filterCount = countLoanFilters(filters);

  const header = (
    <View style={styles.header}>
      {currencies.length > 0 ? (
        <CurrencySwitch options={currencies} value={currency} onChange={chooseCurrency} />
      ) : null}
      <View style={styles.actions}>
        <SelectButton
          grow
          label={categoryLabel}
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

      {housing ? (
        <>
          <View style={[styles.fields, stacked && styles.stackedFields]}>
            <View style={styles.field}>
              <AmountField
                label={t.propertyValue}
                digits={priceDigits}
                currency={currency}
                onChange={setPriceDigits}
              />
            </View>
            <View style={styles.field}>
              <AmountField
                label={`${t.ownContribution} ${t.ownContributionHint}`}
                digits={ownDigits}
                currency={currency}
                onChange={setOwnDigits}
              />
              {required.status === 'ready' ? (
                <AppText variant="caption" muted>
                  {t.contributionPercent(formatNumber(required.contributionPercent, t))}
                </AppText>
              ) : null}
            </View>
          </View>
          <View style={styles.requiredBox} accessibilityLiveRegion="polite">
            <View style={styles.requiredRow}>
              <AppText variant="bodyStrong">{t.requiredLoanAmount}</AppText>
              <AppText variant="title" color="navy">
                {required.status === 'ready' ? formatMoney(required.amount, currency, t, 0) : '—'}
              </AppText>
            </View>
            <AppText variant="caption" muted>
              {t.requiredLoanNote}
            </AppText>
          </View>
        </>
      ) : (
        <AmountField label={t.loanAmount} digits={amountDigits} currency={currency} onChange={(digits) => {
          setAmountDigits(digits);
          setShowError(false);
        }} />
      )}

      {mainError ? (
        <AppText variant="caption" accessibilityRole="alert" style={styles.error}>
          {mainError}
        </AppText>
      ) : null}

      <View style={styles.applyRow}>
        <View style={styles.apply}>
          <Button title={t.showOffers} onPress={applyMain} disabled={housing && required.status === 'error'} />
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t.clearInputs}
          onPress={clearMain}
          style={({ pressed }) => [styles.clear, pressed && styles.clearPressed]}>
          <AppIcon name="close" size={22} color={colors.navy} />
        </Pressable>
      </View>
      {appliedAmount === null ? null : (
        <AppText variant="caption" muted>
          {`${t.loanAmount}: ${formatMoney(appliedAmount, currency, t, 0)}. ${t.amountAppliedNote}`}
        </AppText>
      )}

      <FilterChips filters={activeFilters} onClearAll={() => setFilters(emptyLoanFilters)} />

      <OffersHeading
        count={feed.dataUpdatedAt > 0 ? offers.length : null}
        sortLabel={sortLabel}
        onSort={() => setSheet('sort')}
        updatedAt={feed.dataUpdatedAt}
        isOffline={feed.isError}
      />
    </View>
  );

  return (
    <>
      <OfferList
        feed={feed}
        offers={offers}
        header={header}
        emptyTitle={category.kind === 'saved' ? t.noSavedInList : undefined}
        onOpen={(loan) =>
          calculations.carry(loan, { currency, amount: enteredAmount, months: loanFilterTerm(filters) })
        }
        onClearFilters={() => {
          setFilters(emptyLoanFilters);
          clearMain();
        }}
      />
      <PickerSheet
        visible={sheet === 'category'}
        title={t.loanType}
        options={categoryOptions.map(({ key, label }) => ({ key, label }))}
        selected={categoryKey(category)}
        onSelect={chooseCategory}
        onClose={() => setSheet(null)}
      />
      <PickerSheet
        visible={sheet === 'sort'}
        title={t.sortOffersTitle}
        options={sortOptions}
        selected={sort}
        onSelect={setSort}
        onClose={() => setSheet(null)}
      />
      <LoanFilterSheet
        visible={sheet === 'filters'}
        filters={filters}
        resultCount={offers.length}
        onChange={setFilters}
        onClose={() => setSheet(null)}
      />
    </>
  );
}

const styles = StyleSheet.create({
  header: { gap: spacing.md, paddingBottom: spacing.sm },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  fields: { flexDirection: 'row', gap: spacing.md },
  stackedFields: { flexDirection: 'column' },
  field: { flex: 1, minWidth: 0, gap: spacing.xs },
  requiredBox: {
    gap: spacing.xs,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.bgLight,
  },
  requiredRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  error: { color: colors.text },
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
});
