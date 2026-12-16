import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { useCurrencies, useLoans } from '@/api/hooks';
import { loanLimitWarnings } from '@/calculators/loanCheck';
import { rateChangeNotice, singleRepaymentNotice } from '@/calculators/loanNotices';
import { LoanResult } from '@/calculators/LoanResult';
import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { ChoiceGroup } from '@/components/ChoiceGroup';
import { LoadError, LoadingSkeleton } from '@/components/FeedPlaceholder';
import { Notice } from '@/components/Notice';
import { NumberField } from '@/components/NumberField';
import { OfflineNotice } from '@/components/OfflineNotice';
import { Screen } from '@/components/Screen';
import { SourceNote } from '@/components/SourceNote';
import { parseAmount, parseMonths, parseRate } from '@/format/parseInput';
import { useTexts, type Texts } from '@/i18n/language';
import { nameChoices } from '@/offers/filterChoices';
import { OfferCard } from '@/offers/OfferCard';
import { OfferPicker } from '@/offers/OfferPicker';
import { useBankDirectory } from '@/offers/useBankDirectory';

type RateSource = 'offer' | 'manual';

const rateSources = (t: Texts): readonly { label: string; value: RateSource }[] => [
  { label: t.fromOffer, value: 'offer' },
  { label: t.enterManually, value: 'manual' },
];

export default function LoanCalculatorScreen() {
  const t = useTexts();
  const params = useLocalSearchParams<{ offerId?: string; amount?: string; months?: string }>();
  const feed = useLoans();
  const { data: loans = [] } = feed;
  const { data: currencies = [] } = useCurrencies();
  const { shortName } = useBankDirectory();
  const [offerId, setOfferId] = useState(params.offerId ?? null);
  const [rateSource, setRateSource] = useState<RateSource>('offer');
  const [amountText, setAmountText] = useState(params.amount ?? '');
  const [monthsText, setMonthsText] = useState(params.months ?? '');
  const [rateText, setRateText] = useState('');
  const [manualCurrency, setManualCurrency] = useState<string | null>(null);
  const [pickerVisible, setPickerVisible] = useState(false);

  const usesOffer = rateSource === 'offer';
  const offer = usesOffer ? (loans.find(({ id }) => String(id) === offerId) ?? null) : null;
  const amount = parseAmount(amountText);
  const months = parseMonths(monthsText);
  const rate = usesOffer ? (offer?.nominalRate ?? null) : parseRate(rateText);
  const currency = usesOffer
    ? (offer?.currency ?? null)
    : (manualCurrency ?? currencies[0]?.name ?? null);
  const warnings = offer ? loanLimitWarnings(offer, amount, months, t) : [];
  const notices = offer
    ? [singleRepaymentNotice(offer, t), rateChangeNotice(offer, t)].filter((notice) => notice !== null)
    : [];
  const canCalculate =
    amount !== null && months !== null && rate !== null && warnings.length === 0;

  return (
    <Screen>
      <ChoiceGroup
        title={t.interestRate}
        choices={rateSources(t)}
        isSelected={(value) => value === rateSource}
        onSelect={setRateSource}
      />

      {usesOffer && feed.isPending ? <LoadingSkeleton /> : null}
      {usesOffer && !feed.isPending && !feed.data ? <LoadError onRetry={feed.refetch} /> : null}
      {usesOffer && feed.data ? (
        <>
          <OfflineNotice feed={feed} />
          {offer ? (
            <OfferCard
              offer={offer}
              shortName={shortName(offer.bankName)}
              onPress={() => setPickerVisible(true)}
            />
          ) : null}
          <Button
            title={offer ? t.changeOffer : t.chooseOffer}
            icon="search"
            variant="secondary"
            onPress={() => setPickerVisible(true)}
          />
        </>
      ) : null}
      {usesOffer ? null : (
        <>
          <NumberField
            label={t.annualNominalRate}
            value={rateText}
            onChange={setRateText}
            isValid={rate !== null}
            errorMessage={t.enterRate}
            suffix="%"
          />
          <ChoiceGroup
            title={t.currency}
            choices={nameChoices(currencies)}
            isSelected={(value) => value === currency}
            onSelect={setManualCurrency}
          />
        </>
      )}

      <NumberField
        label={t.loanAmount}
        value={amountText}
        onChange={setAmountText}
        isValid={amount !== null}
        errorMessage={t.enterAmount}
        suffix={currency ?? undefined}
      />
      <NumberField
        label={t.repaymentTermMonths}
        value={monthsText}
        onChange={setMonthsText}
        isValid={months !== null}
        errorMessage={t.enterMonths}
        suffix={t.monthsUnit}
        integer
      />

      {warnings.map((warning) => (
        <Notice key={warning} message={warning} />
      ))}
      {canCalculate ? (
        <LoanResult terms={{ principal: amount, annualRate: rate, months }} currency={currency} />
      ) : null}
      {!canCalculate && warnings.length === 0 ? (
        <AppText muted>
          {rate === null
            ? t.chooseOfferOrRate
            : t.enterAmountAndTerm}
        </AppText>
      ) : null}
      {notices.map(({ message, quotes }) => (
        <Notice key={message} message={message} quotes={quotes} />
      ))}
      {offer ? <SourceNote /> : null}

      <OfferPicker
        visible={pickerVisible}
        offers={loans}
        onSelect={({ id }) => setOfferId(String(id))}
        onClose={() => setPickerVisible(false)}
      />
    </Screen>
  );
}
