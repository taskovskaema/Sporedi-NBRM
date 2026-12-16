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
import { useTexts, type Texts } from '@/i18n/language';
import { OfferPicker } from '@/offers/OfferPicker';

type OfferKind = Offer['kind'];

const kinds = (t: Texts): readonly { label: string; value: OfferKind }[] => [
  { label: t.loan, value: 'loan' },
  { label: t.deposit, value: 'deposit' },
];

export default function OfferAnalysisScreen() {
  const t = useTexts();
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
            {t.analysisIntro}
          </AppText>
          <ChoiceGroup
            title={t.offerKind}
            choices={kinds(t)}
            isSelected={(value) => value === kind}
            onSelect={changeKind}
          />
        </>
      )}
      <Button
        title={offer ? t.analyzeAnother : t.chooseOffer}
        icon="search"
        variant={offer ? 'secondary' : 'primary'}
        onPress={() => setPickerVisible(true)}
      />
      {offer ? (
        <Button
          title={t.offerDetails}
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
