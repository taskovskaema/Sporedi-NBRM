import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';

import { OfferAnalysis } from '@/analysis/OfferAnalysis';
import { useDeposits, useLoans } from '@/api/hooks';
import type { Offer } from '@/api/types';
import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { ChoiceGroup } from '@/components/ChoiceGroup';
import { LoadError, LoadingSkeleton } from '@/components/FeedPlaceholder';
import { OfflineNotice } from '@/components/OfflineNotice';
import { Screen } from '@/components/Screen';
import { OfferPicker } from '@/offers/OfferPicker';

type OfferKind = Offer['kind'];

const kinds: readonly { label: string; value: OfferKind }[] = [
  { label: 'Кредит', value: 'loan' },
  { label: 'Депозит', value: 'deposit' },
];

export default function OfferAnalysisScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ kind?: string; offerId?: string }>();
  const loanFeed = useLoans();
  const depositFeed = useDeposits();
  const [kind, setKind] = useState<OfferKind>(params.kind === 'deposit' ? 'deposit' : 'loan');
  const [chosenId, setChosenId] = useState<string | null>(null);
  const [pickerVisible, setPickerVisible] = useState(false);

  const offerId = chosenId ?? params.offerId;
  const feed = kind === 'loan' ? loanFeed : depositFeed;
  const offers: readonly Offer[] = feed.data ?? [];
  const offer = offers.find(({ id }) => String(id) === offerId) ?? null;

  const changeKind = (next: OfferKind) => {
    if (next !== kind) {
      setKind(next);
      setChosenId(null);
    }
  };

  if (!feed.data) {
    return (
      <Screen>{feed.isPending ? <LoadingSkeleton /> : <LoadError onRetry={feed.refetch} />}</Screen>
    );
  }

  return (
    <Screen>
      <OfflineNotice feed={feed} />
      {offer ? (
        <OfferAnalysis key={`${kind}-${offer.id}`} offer={offer} />
      ) : (
        <>
          <AppText>
            Изберете објавена понуда за да ги видите нејзините услови на едно место, секој со својот
            извор.
          </AppText>
          <ChoiceGroup
            title="Вид на понуда"
            choices={kinds}
            isSelected={(value) => value === kind}
            onSelect={changeKind}
          />
        </>
      )}
      <Button
        title={offer ? 'Анализирај друга понуда' : 'Избери понуда'}
        icon="search"
        variant={offer ? 'secondary' : 'primary'}
        onPress={() => setPickerVisible(true)}
      />
      {offer ? (
        <Button
          title="Детали за понудата"
          variant="secondary"
          onPress={() =>
            router.push({
              pathname: offer.kind === 'loan' ? '/loan/[id]' : '/deposit/[id]',
              params: { id: String(offer.id) },
            })
          }
        />
      ) : null}
      <OfferPicker
        visible={pickerVisible}
        offers={offers}
        onSelect={({ id }) => setChosenId(String(id))}
        onClose={() => setPickerVisible(false)}
      />
    </Screen>
  );
}
