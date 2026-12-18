import { useState } from 'react';
import { Keyboard, StyleSheet, useWindowDimensions, View } from 'react-native';

import { useLoans, useLoanTypes } from '@/api/hooks';
import { useOfferCalculations } from '@/calculators/OfferCalculationsProvider';
import { AppText } from '@/components/AppText';
import { InputField } from '@/components/InputField';
import { formatMoney, formatNumber } from '@/format/format';
import { useTexts } from '@/i18n/language';
import { nameChoices } from '@/offers/filterChoices';
import {
  cleanTermDigits,
  countLoanFilters,
  currencyOptions,
  emptyLoanFilters,
  filterLoans,
  HOUSING_LOAN_TYPE,
  parseDigits,
  parseTermDigits,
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
import { useDebouncedValue } from '@/offers/list/useDebouncedValue';
import { OfferList } from '@/offers/OfferList';
import { useSaved } from '@/saved/SavedProvider';
import { colors, themed, radius, spacing, useLargeText } from '@/theme';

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
  const [termDigits, setTermDigits] = useState('');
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
  const enteredAmount = housing ? (required.status === 'ready' ? required.amount : null) : plainAmount;
  const enteredTerm = parseTermDigits(termDigits);
  const filterAmount = useDebouncedValue(enteredAmount);
  const filterTerm = useDebouncedValue(enteredTerm);

  const offers = sortLoans(
    filterLoans(loans, { currency, category, amount: filterAmount, termMonths: filterTerm }, filters, isSaved),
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

  const clearAmounts = () => {
    setAmountDigits('');
    setPriceDigits('');
    setOwnDigits('');
  };

  const chooseCurrency = (code: string) => {
    if (code !== currency) {
      setChosenCurrency(code);
      clearAmounts();
    }
  };

  const chooseCategory = (key: string) => {
    const next = categoryOptions.find((option) => option.key === key)?.value ?? { kind: 'all' };
    if (categoryKey(next) === categoryKey(category)) {
      return;
    }
    clearAmounts();
    setCategory(next);
    const nextHousing = next.kind === 'type' && next.loanType === HOUSING_LOAN_TYPE;
    setChosenCurrency(preferredCurrency(currencies, nextHousing));
  };

  const housingError =
    housing && required.status === 'error'
      ? {
          priceMissing: t.priceMissing,
          invalidAmounts: t.invalidAmounts,
          contributionTooHigh: t.contributionTooHigh,
        }[required.error]
      : null;
  const amountError = !housing && amountDigits !== '' && plainAmount === null ? t.enterAmount : null;
  const termError = termDigits !== '' && enteredTerm === null ? t.enterValidTerm : null;

  const yesNo = (value: boolean) => (value ? t.yes : t.no);
  const activeFilters: ActiveFilter[] = [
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

  const termField = (
    <InputField
      label={t.loanTermFilter}
      value={termDigits}
      onChange={(text) => setTermDigits(cleanTermDigits(text))}
      inputMode="numeric"
      suffix={t.monthsUnit}
      errorMessage={termError}
      onClear={() => setTermDigits('')}
      clearLabel={t.clearField(t.loanTermFilter)}
    />
  );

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
          {housingError ? (
            <AppText variant="caption" accessibilityRole="alert">
              {housingError}
            </AppText>
          ) : null}
          {termField}
        </>
      ) : (
        <View style={[styles.fields, stacked && styles.stackedFields]}>
          <View style={styles.field}>
            <AmountField
              label={t.loanAmount}
              digits={amountDigits}
              currency={currency}
              onChange={setAmountDigits}
              errorMessage={amountError}
            />
          </View>
          <View style={styles.field}>{termField}</View>
        </View>
      )}

      {enteredAmount === null ? null : (
        <AppText variant="caption" muted>
          {t.amountAppliedNote}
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
        onClearFilters={() => {
          setFilters(emptyLoanFilters);
          clearAmounts();
          setTermDigits('');
        }}
        onOpen={(loan) => calculations.carry(loan, { currency, amount: enteredAmount, months: enteredTerm })}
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

const styles = themed(() => StyleSheet.create({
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
}));
