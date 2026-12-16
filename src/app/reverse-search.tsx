import { useRouter } from 'expo-router';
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
import { parseAmount } from '@/format/parseInput';
import { nameChoices, toggle } from '@/offers/filterChoices';
import { useBankDirectory } from '@/offers/useBankDirectory';
import { ReverseCard } from '@/reverse/ReverseCard';
import { reverseSearch } from '@/reverse/reverseSearch';
import { colors, spacing } from '@/theme';

const toAmountParam = (value: number) => value.toFixed(2).replace('.', ',');

export default function ReverseSearchScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const feed = useLoans();
  const { data: loans, isPending, refetch } = feed;
  const { data: currencies = [] } = useCurrencies();
  const { data: loanTypes } = useLoanTypes();
  const { data: deadlines = [] } = useLoanDeadlines();
  const { shortName } = useBankDirectory();
  const [paymentText, setPaymentText] = useState('');
  const [neededText, setNeededText] = useState('');
  const [months, setMonths] = useState<number | null>(null);
  const [selectedCurrency, setSelectedCurrency] = useState<string | null>(null);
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
        Внесете месечна рата што можете да ја плаќате и погледнете до кој износ на кредит води таа.
      </AppText>
      <NumberField
        label="Месечна рата"
        value={paymentText}
        onChange={setPaymentText}
        isValid={payment !== null}
        errorMessage="Внесете износ поголем од нула"
        suffix={currency ?? undefined}
      />
      <NumberField
        label="Потребен износ (незадолжително)"
        value={neededText}
        onChange={setNeededText}
        isValid={neededAmount !== null}
        errorMessage="Внесете износ поголем од нула"
        suffix={currency ?? undefined}
      />
      <ChoiceGroup
        title="Валута"
        choices={nameChoices(currencies)}
        isSelected={(value) => value === currency}
        onSelect={setSelectedCurrency}
      />
      <ChoiceGroup
        title="Тип на кредит"
        choices={nameChoices(loanTypes)}
        isSelected={(value) => value === loanType}
        onSelect={(value) => setLoanType(toggle(loanType, value))}
      />
      <ChoiceGroup
        title="Рок на отплата"
        hint="Понуди со максимален рок еднаков или подолг од избраниот"
        choices={deadlines.map((value) => ({ label: formatMonths(value), value }))}
        isSelected={(value) => value === months}
        onSelect={setMonths}
      />
      <AppText variant="caption" muted>
        Пресметката ја користи почетната номинална стапка; кај комбинирани и варијабилни кредити
        ратата подоцна се менува.
      </AppText>
      {isPending ? <LoadingSkeleton /> : null}
      {!isPending && !loans ? <LoadError onRetry={refetch} /> : null}
      {loans && !isReady ? (
        <AppText muted>Внесете месечна рата и изберете рок за пресметка.</AppText>
      ) : null}
      {isReady ? (
        <AppText variant="label" accessibilityLiveRegion="polite">
          Број на понуди: {matches.length}
        </AppText>
      ) : null}
      {skipped > 0 ? (
        <AppText variant="caption" muted>
          Понуди што не се пресметани, бидејќи главницата се враќа еднократно или нема стапка:{' '}
          {skipped}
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
        isReady ? <MessageView icon="search" title="Нема понуди за избраните услови" /> : undefined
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
                amount: toAmountParam(item.principal),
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
