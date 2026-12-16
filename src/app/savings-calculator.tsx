import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';

import { useCurrencies, useDepositDeadlines, useDeposits } from '@/api/hooks';
import { calculateSavings, rankSavings } from '@/calculators/savings';
import { SavingsCard } from '@/calculators/SavingsCard';
import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { ChoiceGroup } from '@/components/ChoiceGroup';
import { LoadError, LoadingSkeleton } from '@/components/FeedPlaceholder';
import { MessageView } from '@/components/MessageView';
import { NumberField } from '@/components/NumberField';
import { Screen } from '@/components/Screen';
import { SourceNote } from '@/components/SourceNote';
import { formatMonths } from '@/format/format';
import { parseAmount } from '@/format/parseInput';
import { nameChoices } from '@/offers/filterChoices';
import { useBankDirectory } from '@/offers/useBankDirectory';

const GROSS_LABEL =
  'Бруто износ, пред евентуален данок и надоместоци; точниот износ го пресметува банката.';

export default function SavingsCalculatorScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ offerId?: string }>();
  const { data: deposits, isPending, refetch } = useDeposits();
  const { data: currencies = [] } = useCurrencies();
  const { data: deadlines = [] } = useDepositDeadlines();
  const { shortName } = useBankDirectory();
  const [offerId, setOfferId] = useState(params.offerId ?? null);
  const [amountText, setAmountText] = useState('');
  const [selectedCurrency, setSelectedCurrency] = useState<string | null>(null);
  const [termMonths, setTermMonths] = useState<number | null>(null);

  const offer = deposits?.find(({ id }) => String(id) === offerId) ?? null;
  const currency = offer ? offer.currency : (selectedCurrency ?? currencies[0]?.name ?? null);
  const amount = parseAmount(amountText);
  const isReady = amount !== null && (offer !== null || termMonths !== null);
  const results = !isReady
    ? []
    : offer
      ? [calculateSavings(offer, amount)]
      : rankSavings(deposits ?? [], amount, currency, termMonths);

  return (
    <Screen>
      <NumberField
        label="Износ за штедење"
        value={amountText}
        onChange={setAmountText}
        isValid={amount !== null}
        errorMessage="Внесете износ поголем од нула"
        suffix={currency ?? undefined}
      />
      {offer ? (
        <Button
          title="Прикажи ги сите понуди"
          variant="secondary"
          onPress={() => setOfferId(null)}
        />
      ) : (
        <>
          <ChoiceGroup
            title="Валута"
            choices={nameChoices(currencies)}
            isSelected={(value) => value === currency}
            onSelect={setSelectedCurrency}
          />
          <ChoiceGroup
            title="Рок на орочување"
            choices={deadlines
              .filter((months) => months > 0)
              .map((months) => ({ label: formatMonths(months), value: months }))}
            isSelected={(value) => value === termMonths}
            onSelect={setTermMonths}
          />
        </>
      )}

      {isPending ? <LoadingSkeleton /> : null}
      {!isPending && !deposits ? <LoadError onRetry={refetch} /> : null}
      {deposits && !isReady ? (
        <AppText muted>
          {offer ? 'Внесете износ за пресметка.' : 'Внесете износ и изберете рок за пресметка.'}
        </AppText>
      ) : null}
      {isReady && results.length === 0 ? (
        <MessageView icon="search" title="Нема понуди за избраната валута и рок" />
      ) : null}
      {results.length > 0 ? <AppText variant="label">{GROSS_LABEL}</AppText> : null}
      {results.map((result) => (
        <SavingsCard
          key={result.deposit.id}
          result={result}
          shortName={shortName(result.deposit.bankName)}
          onPress={() =>
            router.push({
              pathname: '/deposit/[id]',
              params: { id: String(result.deposit.id) },
            })
          }
        />
      ))}
      {results.length > 0 ? <SourceNote /> : null}
    </Screen>
  );
}
