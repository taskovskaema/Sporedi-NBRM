import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { useCurrencies, useDeposits } from '@/api/hooks';
import type { Deposit } from '@/api/types';
import { depositUnavailableText } from '@/calculators/calculationTexts';
import { depositUnavailable, paidInAdvanceQuotes } from '@/calculators/depositCalculation';
import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { ChoiceGroup } from '@/components/ChoiceGroup';
import { DetailRow } from '@/components/DetailRow';
import { LoadError, LoadingSkeleton } from '@/components/FeedPlaceholder';
import { Notice } from '@/components/Notice';
import { NumberField } from '@/components/NumberField';
import { OfflineNotice } from '@/components/OfflineNotice';
import { Screen } from '@/components/Screen';
import { Segmented } from '@/components/Segmented';
import { SourceNote } from '@/components/SourceNote';
import { DENAR, formatMoney, formatMonths, formatOfferAmount } from '@/format/format';
import { parseAmount, parseMonths, parseRate } from '@/format/parseInput';
import { useTexts, type Texts } from '@/i18n/language';
import { nameChoices } from '@/offers/filterChoices';
import { OfferCard } from '@/offers/OfferCard';
import { OfferPicker } from '@/offers/OfferPicker';
import { spacing } from '@/theme';

import {
  checkDepositOffer,
  depositOutcome,
  matchingDeposits,
  readDepositMode,
  stepAmount,
  stepFor,
  stepMonths,
  type CalculatorParams,
  type DepositMode,
  type DepositOfferCheck,
  type DepositOutcome,
  type DepositTarget,
} from './calculatorModel';
import { OfferActions } from './OfferActions';
import { ResultCard } from './ResultCard';
import { SelectedOffer } from './SelectedOffer';
import { StepperField } from './StepperField';

const MONTH_STEP = 12;
const MAX_MONTHS = 600;

type Problem = { message: string; quotes: string[] };

function offerProblem(check: DepositOfferCheck, deposit: Deposit, mode: DepositMode, t: Texts): Problem | null {
  switch (check.status) {
    case 'unavailable':
      return {
        message: depositUnavailableText(check.reason, t),
        quotes: check.reason === 'paidInAdvance' ? paidInAdvanceQuotes(deposit) : [],
      };
    case 'termMismatch':
      return { message: t.depositTermExact(formatMonths(check.termMonths, t)), quotes: [] };
    case 'unreachable':
      return { message: t.zeroRateNoInterest, quotes: [] };
    case 'belowMinimum': {
      const limit = formatOfferAmount(check.minAmount, deposit.currency, t);
      return { message: mode === 'earn' ? t.amountTooLow(limit) : t.minimumDepositNote(limit), quotes: [] };
    }
    default:
      return null;
  }
}

const outcomeOf = (check: DepositOfferCheck | null): DepositOutcome | null =>
  check?.status === 'ready' ? check.outcome : check?.status === 'belowMinimum' ? check.outcome : null;

export function DepositTab({ params }: { params: CalculatorParams }) {
  const t = useTexts();
  const router = useRouter();
  const feed = useDeposits();
  const { data: deposits } = feed;
  const { data: currencies = [] } = useCurrencies();
  const [mode, setMode] = useState<DepositMode>(readDepositMode(params.mode));
  const [offerId, setOfferId] = useState(params.offerId ?? null);
  const [amountText, setAmountText] = useState(params.amount ?? '');
  const [interestText, setInterestText] = useState('');
  const [monthsText, setMonthsText] = useState(params.months ?? '');
  const [rateText, setRateText] = useState('');
  const [manualCurrency, setManualCurrency] = useState<string | null>(params.currency ?? null);
  const [pickerVisible, setPickerVisible] = useState(false);

  const offer = deposits?.find(({ id }) => String(id) === offerId) ?? null;
  const currency = offer ? offer.currency : (manualCurrency ?? DENAR);
  const rate = offer ? offer.nominalRate : parseRate(rateText);
  const amount = parseAmount(amountText);
  const interest = parseAmount(interestText);
  const effectiveMonthsText = monthsText || String(offer?.termMonths ?? '');
  const months = parseMonths(effectiveMonthsText);
  const offerReason = offer ? depositUnavailable(offer) : null;
  const target: DepositTarget | null =
    mode === 'earn'
      ? amount === null
        ? null
        : { kind: 'amount', amount }
      : interest === null
        ? null
        : { kind: 'interest', interest };
  const isReady = target !== null && months !== null;

  const offerCheck = offer && isReady ? checkDepositOffer(offer, months, target) : null;
  const problem = offer && offerCheck ? offerProblem(offerCheck, offer, mode, t) : null;
  const outcome = offer
    ? outcomeOf(offerCheck)
    : isReady && rate !== null
      ? depositOutcome(rate, months, target)
      : null;
  const manualZero = !offer && isReady && rate === 0 && mode === 'invest';
  const matches = isReady && deposits ? matchingDeposits(deposits, currency, months, target) : null;

  const selectOffer = (deposit: Deposit) => {
    setOfferId(String(deposit.id));
    if (deposit.termMonths !== null) {
      setMonthsText(String(deposit.termMonths));
    }
  };

  return (
    <View style={styles.fill}>
      <Screen contentContainerStyle={styles.content}>
        <Segmented
          items={[
            { key: 'earn', label: t.howMuchWillIEarn },
            { key: 'invest', label: t.howMuchToDeposit },
          ]}
          value={mode}
          onChange={setMode}
        />
        {feed.isPending ? <LoadingSkeleton /> : null}
        {!feed.isPending && !deposits ? <LoadError onRetry={feed.refetch} /> : null}
        <OfflineNotice feed={feed} />

        <SelectedOffer offer={offer} onChange={() => setPickerVisible(true)}>
          {offer ? null : (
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
        </SelectedOffer>

        {mode === 'earn' ? (
          <StepperField
            label={t.depositAmount}
            value={amountText}
            onChange={setAmountText}
            onStep={(direction) => setAmountText(stepAmount(amount, stepFor(currency, 10000, 500), direction))}
            isValid={amount !== null}
            errorMessage={t.enterAmount}
            suffix={currency ?? undefined}
          />
        ) : (
          <StepperField
            label={t.wantedInterest}
            value={interestText}
            onChange={setInterestText}
            onStep={(direction) => setInterestText(stepAmount(interest, stepFor(currency, 1000, 50), direction))}
            isValid={interest !== null}
            errorMessage={t.enterAmount}
            suffix={currency ?? undefined}
          />
        )}
        <StepperField
          label={t.termMonthsLabel}
          value={effectiveMonthsText}
          onChange={setMonthsText}
          onStep={(direction) => setMonthsText(stepMonths(months, MONTH_STEP, direction, MAX_MONTHS))}
          isValid={months !== null}
          errorMessage={t.enterMonths}
          suffix={t.monthsUnit}
          hint={months === null ? undefined : t.termInYearsHint(months)}
          integer
        />

        {outcome && mode === 'earn' ? (
          <ResultCard
            label={t.youWillEarn}
            value={formatMoney(outcome.summary.interest, currency, t)}
            rows={[{ label: t.youWillHave, value: formatMoney(outcome.summary.payout, currency, t) }]}
            note={t.grossNotice}
          />
        ) : null}
        {outcome && mode === 'invest' ? (
          <ResultCard
            label={t.youNeedToDeposit}
            value={formatMoney(outcome.principal, currency, t)}
            rows={[
              { label: t.youWillEarn, value: formatMoney(outcome.summary.interest, currency, t) },
              { label: t.youWillHave, value: formatMoney(outcome.summary.payout, currency, t) },
            ]}
            note={t.grossNotice}
          />
        ) : null}
        {offer && offerReason && !isReady ? (
          <Notice
            message={depositUnavailableText(offerReason, t)}
            quotes={offerReason === 'paidInAdvance' ? paidInAdvanceQuotes(offer) : []}
          />
        ) : null}
        {problem ? <Notice message={problem.message} quotes={problem.quotes} /> : null}
        {manualZero ? <Notice message={t.zeroRateNoInterest} /> : null}
        {!isReady ? (
          <AppText muted>{mode === 'earn' ? t.enterAmountAndMonths : t.enterInterestAndMonths}</AppText>
        ) : null}
        {isReady && !offer && rate === null ? <AppText muted>{t.enterRateFirst}</AppText> : null}

        {matches ? (
          <View style={styles.list}>
            <AppText variant="heading" accessibilityRole="header">
              {t.offersWhereItWorks(matches.filter(({ check }) => check.status === 'ready').length)}
            </AppText>
            <AppText variant="caption" muted>
              {t.depositMatchRule}
            </AppText>
            {matches.length === 0 ? <AppText muted>{t.noMatchingOffers}</AppText> : null}
            {matches.map(({ deposit, check }) => {
              const rowOutcome = outcomeOf(check);
              const rowProblem = offerProblem(check, deposit, mode, t);
              return (
                <View key={deposit.id} style={styles.match}>
                  <OfferCard
                    offer={deposit}
                    onPress={() => router.push({ pathname: '/deposit/[id]', params: { id: String(deposit.id) } })}
                  />
                  {rowOutcome ? (
                    <View>
                      {mode === 'invest' ? (
                        <DetailRow
                          label={t.youNeedToDeposit}
                          value={formatMoney(rowOutcome.principal, deposit.currency, t)}
                          strong
                        />
                      ) : null}
                      <DetailRow
                        label={t.youWillEarn}
                        value={formatMoney(rowOutcome.summary.interest, deposit.currency, t)}
                        strong
                      />
                      <DetailRow
                        label={t.youWillHave}
                        value={formatMoney(rowOutcome.summary.payout, deposit.currency, t)}
                      />
                    </View>
                  ) : null}
                  {rowProblem ? (
                    <AppText variant="caption">{rowProblem.message}</AppText>
                  ) : null}
                  <Button
                    title={t.calculateWithOffer}
                    icon="calculator"
                    variant="secondary"
                    onPress={() => selectOffer(deposit)}
                  />
                </View>
              );
            })}
          </View>
        ) : null}
        {offer || (matches && matches.length > 0) ? <SourceNote /> : null}
      </Screen>
      {offer ? <OfferActions offer={offer} /> : null}
      <OfferPicker
        visible={pickerVisible}
        offers={deposits ?? []}
        onSelect={selectOffer}
        onClose={() => setPickerVisible(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  content: { gap: spacing.lg },
  list: { gap: spacing.md },
  match: { gap: spacing.sm, paddingBottom: spacing.md },
});
