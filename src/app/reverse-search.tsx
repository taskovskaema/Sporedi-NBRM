import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useCurrencies, useLoanDeadlines, useLoans, useLoanTypes } from '@/api/hooks';
import { AppText } from '@/components/AppText';
import { ChoiceGroup } from '@/components/ChoiceGroup';
import { LoadError, LoadingSkeleton } from '@/components/FeedPlaceholder';
import { MessageView } from '@/components/MessageView';
import { NumberField } from '@/components/NumberField';
import { OfflineNotice } from '@/components/OfflineNotice';
import { SourceNote } from '@/components/SourceNote';
import { formatMonths } from '@/format/format';
import { parseAmount, toAmountText } from '@/format/parseInput';
import { useTexts } from '@/i18n/language';
import { nameChoices, toggle } from '@/offers/filterChoices';
import { useBankDirectory } from '@/offers/useBankDirectory';
import { ReverseCard } from '@/reverse/ReverseCard';
import { reverseSearch } from '@/reverse/reverseSearch';
import { colors, spacing } from '@/theme';

export default function ReverseSearchScreen() {
  const t = useTexts();
  const router = useRouter();
  const params = useLocalSearchParams<{ payment?: string; currency?: string }>();
  const insets = useSafeAreaInsets();
  const feed = useLoans();
  const { data: loans, isPending, refetch } = feed;
  const { data: currencies = [] } = useCurrencies();
  const { data: loanTypes } = useLoanTypes();
  const { data: deadlines = [] } = useLoanDeadlines();
  const { shortName } = useBankDirectory();
  const [paymentText, setPaymentText] = useState(params.payment ?? '');
  const [neededText, setNeededText] = useState('');
  const [months, setMonths] = useState<number | null>(null);
  const [selectedCurrency, setSelectedCurrency] = useState<string | null>(params.currency ?? null);
  const [loanType, setLoanType] = useState<string | null>(null);

  const payment = parseAmount(paymentText);
  const neededAmount = parseAmount(neededText);
  const currency = selectedCurrency ?? currencies[0]?.name ?? null;
  const isReady = payment !== null && months !== null && loans !== undefined;
  const { matches, skipped } = isReady
    ? reverseSearch(loans, { payment, months, currency, loanType, neededAmount })
    : { matches: [], skipped: 0 };

  const header = (
    <View style={styles.form}>
      <OfflineNotice feed={feed} />
      <AppText>
        {t.reverseIntro}
      </AppText>
      <NumberField
        label={t.monthlyPayment}
        value={paymentText}
        onChange={setPaymentText}
        isValid={payment !== null}
        errorMessage={t.enterAmount}
        suffix={currency ?? undefined}
      />
      <NumberField
        label={t.neededAmount}
        value={neededText}
        onChange={setNeededText}
        isValid={neededAmount !== null}
        errorMessage={t.enterAmount}
        suffix={currency ?? undefined}
      />
      <ChoiceGroup
        title={t.currency}
        choices={nameChoices(currencies)}
        isSelected={(value) => value === currency}
        onSelect={setSelectedCurrency}
      />
      <ChoiceGroup
        title={t.loanType}
        choices={nameChoices(loanTypes)}
        isSelected={(value) => value === loanType}
        onSelect={(value) => setLoanType(toggle(loanType, value))}
      />
      <ChoiceGroup
        title={t.repaymentTerm}
        hint={t.termHint}
        choices={deadlines.map((value) => ({ label: formatMonths(value, t), value }))}
        isSelected={(value) => value === months}
        onSelect={setMonths}
      />
      <AppText variant="caption" muted>
        {t.reverseRateNotice}
      </AppText>
      {isPending ? <LoadingSkeleton /> : null}
      {!isPending && !loans ? <LoadError onRetry={refetch} /> : null}
      {loans && !isReady ? (
        <AppText muted>{t.enterPaymentAndTerm}</AppText>
      ) : null}
      {isReady ? (
        <AppText variant="label" accessibilityLiveRegion="polite">
          {t.offerCount(matches.length)}
        </AppText>
      ) : null}
      {skipped > 0 ? (
        <AppText variant="caption" muted>
          {t.skippedOffers(skipped)}
        </AppText>
      ) : null}
    </View>
  );

  return (
    <FlatList
      style={styles.list}
      contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + spacing.xl }]}
      keyboardShouldPersistTaps="handled"
      data={matches}
      keyExtractor={({ loan }) => String(loan.id)}
      initialNumToRender={3}
      ListHeaderComponent={header}
      ListEmptyComponent={
        isReady ? <MessageView icon="search" title={t.noOffersForCriteria} /> : undefined
      }
      ListFooterComponent={matches.length > 0 ? <SourceNote /> : undefined}
      renderItem={({ item }) => (
        <ReverseCard
          match={item}
          shortName={shortName(item.loan.bankName)}
          onOpen={() =>
            router.push({ pathname: '/loan/[id]', params: { id: String(item.loan.id) } })
          }
          onCalculate={() =>
            router.push({
              pathname: '/loan-calculator',
              params: {
                offerId: String(item.loan.id),
                amount: toAmountText(item.principal),
                months: String(months),
              },
            })
          }
        />
      )}
    />
  );
}

const styles = StyleSheet.create({
  list: { flex: 1, backgroundColor: colors.white },
  content: { padding: spacing.lg, gap: spacing.md },
  form: { gap: spacing.lg },
});
