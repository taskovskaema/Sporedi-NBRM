import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';

import { useDeposits, useLoans, useLoanTypes } from '@/api/hooks';
import type { Deposit, Loan, Offer } from '@/api/types';
import { rateChangeNotice, singleRepaymentNotice } from '@/calculators/loanNotices';
import { categoriesFor, sameCategory, type CompareCategory } from '@/compare/categories';
import { CategoryDropdown } from '@/compare/CategoryDropdown';
import { useCompare } from '@/compare/CompareProvider';
import { CompareHeadline, CompareRowList, DifferencesSwitch } from '@/compare/CompareResults';
import {
  depositFactRows,
  depositResultRows,
  hasMixedCurrencies,
  loanFactRows,
  loanResultRows,
} from '@/compare/compareRows';
import { CompareSlots, type SlotView } from '@/compare/CompareSlots';
import { KindTabs } from '@/compare/KindTabs';
import { OfferPickerSheet } from '@/compare/OfferPickerSheet';
import { resolveCompared, slotConflict, slotCount } from '@/compare/selection';
import {
  canSaveComparison,
  createComparison,
  defaultComparisonName,
  liveView,
} from '@/comparisons/comparisons';
import { useComparisons } from '@/comparisons/ComparisonsProvider';
import { ExportSheet } from '@/comparisons/ExportSheet';
import { buildExportTable } from '@/comparisons/exportTable';
import { AppIcon } from '@/components/AppIcon';
import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { DataStatus } from '@/components/DataStatus';
import { LoadError, LoadingSkeleton } from '@/components/FeedPlaceholder';
import { Notice } from '@/components/Notice';
import { NumberField } from '@/components/NumberField';
import { Screen } from '@/components/Screen';
import { SourceNote } from '@/components/SourceNote';
import { parseAmount, parseMonths } from '@/format/parseInput';
import { useTexts } from '@/i18n/language';
import { nameChoices } from '@/offers/filterChoices';
import { savedBankName, savedOfKind } from '@/saved/saved';
import { useSaved } from '@/saved/SavedProvider';
import { colors, radius, spacing } from '@/theme';

const isLoan = (offer: Offer): offer is Loan => offer.kind === 'loan';
const isDeposit = (offer: Offer): offer is Deposit => offer.kind === 'deposit';

type ChosenCategories = Partial<Record<Offer['kind'], CompareCategory>>;

export default function CompareScreen() {
  const t = useTexts();
  const router = useRouter();
  const { selection, fill, remove, clear } = useCompare();
  const { saved } = useSaved();
  const loanFeed = useLoans();
  const depositFeed = useDeposits();
  const { data: loanTypes } = useLoanTypes();
  const [chosenKind, setChosenKind] = useState<Offer['kind']>('loan');
  const [chosenCategories, setChosenCategories] = useState<ChosenCategories>({});
  const [pickerSlot, setPickerSlot] = useState<number | null>(null);
  const [noSavedNotice, setNoSavedNotice] = useState(false);
  const [onlyDifferences, setOnlyDifferences] = useState(false);
  const [amountText, setAmountText] = useState('');
  const [monthsText, setMonthsText] = useState('');
  const { add: addComparison } = useComparisons();
  const [savedNotice, setSavedNotice] = useState<{ id: string; offerKey: string } | null>(null);
  const [exporting, setExporting] = useState(false);

  const kind = selection[0]?.kind ?? chosenKind;
  const feed = kind === 'loan' ? loanFeed : depositFeed;
  const categories = categoriesFor(
    kind,
    nameChoices(loanTypes).map(({ value }) => value),
    t,
  );
  const savedCategory: CompareCategory = { type: 'saved', label: t.savedOffers };
  const chosenCategory = chosenCategories[kind];
  const category =
    chosenCategory &&
    (chosenCategory.type === 'saved' || categories.some((item) => sameCategory(item, chosenCategory)))
      ? chosenCategory
      : (categories[0] ?? savedCategory);
  const savedCount = savedOfKind(saved, kind).length;

  const resolved = feed.data ? resolveCompared<Offer>(selection, feed.data) : null;
  const offers = resolved?.map(({ offer }) => offer).filter((offer) => offer !== null) ?? [];
  const offerKey = offers.map(({ kind: offerKind, id }) => `${offerKind}-${id}`).join(',');
  const slots: SlotView[] = Array.from({ length: slotCount(selection.length) }, (_, index) => {
    const item = resolved?.[index];
    const entry = selection[index];
    if (!entry) {
      return { state: 'empty' };
    }
    if (item?.offer) {
      return { state: 'offer', offer: item.offer };
    }
    return { state: 'gone', bankName: savedBankName(entry) };
  });

  const changeKind = (next: Offer['kind']) => {
    if (next === kind) {
      return;
    }
    if (selection.length === 0) {
      setChosenKind(next);
      return;
    }
    Alert.alert(t.comparisonOtherKind, t.switchKindHelp, [
      { text: t.cancel, style: 'cancel' },
      {
        text: t.newComparison,
        onPress: () => {
          clear();
          setChosenKind(next);
        },
      },
    ]);
  };

  const changeCategory = (next: CompareCategory) => {
    setChosenCategories({ ...chosenCategories, [kind]: next });
    setNoSavedNotice(false);
  };

  const pick = (slot: number) => {
    if (category.type === 'saved' && savedCount === 0) {
      setNoSavedNotice(true);
      return;
    }
    setNoSavedNotice(false);
    setPickerSlot(slot);
  };

  const removeSlot = (slot: number) => {
    const entry = selection[slot];
    if (entry) {
      remove(entry.id);
    }
  };

  const openOffer = ({ kind: offerKind, id }: Offer) =>
    router.push({
      pathname: offerKind === 'loan' ? '/loan/[id]' : '/deposit/[id]',
      params: { id: String(id) },
    });

  return (
    <Screen>
      <AppText muted>{t.compareIntro}</AppText>
      <KindTabs kind={kind} onChange={changeKind} />
      <CategoryDropdown
        categories={categories}
        savedCategory={savedCategory}
        savedCount={savedCount}
        value={category}
        onChange={changeCategory}
      />
      {feed.data ? <CompareSlots slots={slots} onPick={pick} onRemove={removeSlot} /> : null}
      {noSavedNotice ? (
        <Notice message={t.noSavedOffers}>
          <AppText variant="caption">{t.noSavedOffersHelp}</AppText>
        </Notice>
      ) : null}
      <View style={styles.divider} />
      {feed.data ? (
        <>
          <DataStatus updatedAt={feed.dataUpdatedAt} isOffline={feed.isError} />
          {offers.length < 2 ? (
            <EmptyState
              message={
                offers.length === 1
                  ? t.compareEmptyOne
                  : category.type === 'saved'
                    ? t.compareEmptySaved
                    : t.compareEmptyNone
              }
            />
          ) : (
            <Results
              offers={offers}
              names={offers.map(({ bankName }) => bankName ?? t.noData)}
              onlyDifferences={onlyDifferences}
              onOnlyDifferences={setOnlyDifferences}
              amountText={amountText}
              monthsText={monthsText}
              onAmount={setAmountText}
              onMonths={setMonthsText}
              onOpen={openOffer}
            />
          )}
          {canSaveComparison(offers) ? (
            <>
              <Button
                title={t.saveComparison}
                icon="bookmark"
                onPress={() => {
                  const comparison = createComparison(offers, t);
                  if (comparison) {
                    addComparison(comparison);
                    setSavedNotice({ id: comparison.id, offerKey });
                  }
                }}
              />
              {savedNotice !== null && savedNotice.offerKey === offerKey ? (
                <Notice message={t.comparisonSavedNotice}>
                  <Button
                    title={t.savedComparisons}
                    variant="secondary"
                    onPress={() =>
                      router.push({ pathname: '/saved-comparison/[id]', params: { id: savedNotice.id } })
                    }
                  />
                </Notice>
              ) : null}
              <Button
                title={t.exportComparison}
                icon="share"
                variant="secondary"
                onPress={() => setExporting(true)}
              />
              <ExportSheet
                visible={exporting}
                table={() =>
                  buildExportTable(
                    liveView(offers, t),
                    defaultComparisonName(offers, t),
                    t,
                  )
                }
                onClose={() => setExporting(false)}
              />
            </>
          ) : null}
          {selection.length > 0 ? (
            <Button title={t.clearComparison} variant="secondary" onPress={clear} />
          ) : null}
          <SourceNote />
        </>
      ) : feed.isPending ? (
        <LoadingSkeleton />
      ) : (
        <LoadError onRetry={feed.refetch} />
      )}
      {pickerSlot !== null && feed.data ? (
        <OfferPickerSheet
          kind={kind}
          category={category}
          offers={feed.data}
          conflictOf={(offer) => slotConflict(selection, pickerSlot, offer)}
          onChoose={(offer) => {
            fill(pickerSlot, offer);
            setPickerSlot(null);
          }}
          onClose={() => setPickerSlot(null)}
        />
      ) : null}
    </Screen>
  );
}

function EmptyState({ message }: { message: string }) {
  return (
    <View style={styles.empty}>
      <View style={styles.emptyIcon}>
        <AppIcon name="compare" size={32} />
      </View>
      <AppText muted style={styles.centered}>
        {message}
      </AppText>
    </View>
  );
}

type ResultsProps = {
  offers: readonly Offer[];
  names: readonly string[];
  onlyDifferences: boolean;
  onOnlyDifferences: (value: boolean) => void;
  amountText: string;
  monthsText: string;
  onAmount: (text: string) => void;
  onMonths: (text: string) => void;
  onOpen: (offer: Offer) => void;
};

function Results(props: ResultsProps) {
  const { offers, names, onlyDifferences, amountText, monthsText } = props;
  const t = useTexts();
  const comparesLoans = offers[0]?.kind === 'loan';
  const loans = offers.filter(isLoan);
  const deposits = offers.filter(isDeposit);
  const input = { amount: parseAmount(amountText), months: parseMonths(monthsText) };
  const factRows = comparesLoans ? loanFactRows(loans, t) : depositFactRows(deposits, t);
  const headlineLabel = comparesLoans ? t.totalCostRate : t.nominalRate;
  const headline = factRows.find(({ label }) => label === headlineLabel);
  const otherRows = factRows.filter((row) => row !== headline);
  const resultRows = comparesLoans
    ? loanResultRows(loans, input, t)
    : depositResultRows(deposits, input, t);
  const mixedCurrencies = hasMixedCurrencies(offers);
  const notices = loans.flatMap((loan) =>
    [singleRepaymentNotice(loan, t), rateChangeNotice(loan, t)]
      .filter((notice) => notice !== null)
      .map((notice) => ({ ...notice, loan })),
  );

  return (
    <>
      {headline ? (
        <CompareHeadline row={headline} offers={offers} names={names} onOpen={props.onOpen} />
      ) : null}
      <DifferencesSwitch value={onlyDifferences} onChange={props.onOnlyDifferences} />
      <CompareRowList rows={otherRows} names={names} onlyDifferences={onlyDifferences} />
      <AppText variant="heading" accessibilityRole="header">
        {t.calculation}
      </AppText>
      <NumberField
        label={t.amount}
        value={amountText}
        onChange={props.onAmount}
        isValid={input.amount !== null}
        errorMessage={t.enterAmount}
        suffix={mixedCurrencies ? undefined : (offers[0]?.currency ?? undefined)}
      />
      <NumberField
        label={comparesLoans ? t.repaymentTermMonths : t.depositTermMonths}
        value={monthsText}
        onChange={props.onMonths}
        isValid={input.months !== null}
        errorMessage={t.enterMonths}
        suffix={t.monthsUnit}
        integer
      />
      {mixedCurrencies ? <Notice message={t.mixedCurrencies} /> : null}
      {resultRows.length > 0 ? (
        <CompareRowList rows={resultRows} names={names} onlyDifferences={false} />
      ) : null}
      <AppText variant="caption" muted>
        {resultRows.length === 0 ? `${t.enterForComparison} ` : ''}
        {t.lowestIsBold}
      </AppText>
      {!comparesLoans ? <AppText variant="label">{t.grossNotice}</AppText> : null}
      {notices.map(({ loan, message, quotes }) => (
        <Notice
          key={`${loan.id}-${message}`}
          message={`${loan.bankName ?? t.noData}: ${message}`}
          quotes={quotes}
        />
      ))}
    </>
  );
}

const styles = StyleSheet.create({
  divider: { height: StyleSheet.hairlineWidth, backgroundColor: colors.border },
  empty: { alignItems: 'center', gap: spacing.md, paddingVertical: spacing.xl },
  emptyIcon: { padding: spacing.lg, borderRadius: radius.lg, backgroundColor: colors.bgLight },
  centered: { textAlign: 'center', maxWidth: 280 },
});
