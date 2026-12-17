import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { useCurrencies, useLoans } from '@/api/hooks';
import type { Loan } from '@/api/types';
import { AmortizationTable } from '@/calculators/AmortizationTable';
import { rateChangeNotice, singleRepaymentNotice } from '@/calculators/loanNotices';
import { checkCalculation } from '@/calculators/offerCalculation';
import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { ChoiceGroup } from '@/components/ChoiceGroup';
import { LoadError, LoadingSkeleton } from '@/components/FeedPlaceholder';
import { Notice } from '@/components/Notice';
import { NumberField } from '@/components/NumberField';
import { OfflineNotice } from '@/components/OfflineNotice';
import { Screen } from '@/components/Screen';
import { Segmented } from '@/components/Segmented';
import { SourceNote } from '@/components/SourceNote';
import { amortizationSchedule } from '@/finance/loan';
import { DENAR, formatMoney, formatMonths, formatOfferAmount } from '@/format/format';
import { parseAmount, parseMonths, parseRate, toAmountText } from '@/format/parseInput';
import { useTexts, type Texts } from '@/i18n/language';
import { nameChoices } from '@/offers/filterChoices';
import { OfferPicker } from '@/offers/OfferPicker';
import { ReverseCard } from '@/reverse/ReverseCard';
import { reverseSearch } from '@/reverse/reverseSearch';
import { spacing } from '@/theme';

import {
  borrowForOffer,
  borrowForRate,
  manualLoanOffer,
  readLoanMode,
  stepAmount,
  stepFor,
  stepMonths,
  type BorrowCheck,
  type CalculatorParams,
  type LoanMode,
} from './calculatorModel';
import { OfferActions } from './OfferActions';
import { ResultCard } from './ResultCard';
import { SelectedOffer } from './SelectedOffer';
import { StepperField } from './StepperField';

const MONTH_STEP = 12;
const MAX_MONTHS = 600;

function borrowMessage(check: BorrowCheck, loan: Loan | null, t: Texts): string | null {
  if (check.status === 'singleRepayment') {
    return t.singleRepayment;
  }
  if (check.status === 'rateMissing') {
    return t.rateMissing;
  }
  if (check.status === 'termTooLong') {
    return t.termTooLong(formatMonths(loan?.maxTermMonths ?? null, t));
  }
  return null;
}

export function LoanTab({ params }: { params: CalculatorParams }) {
  const t = useTexts();
  const router = useRouter();
  const feed = useLoans();
  const { data: loans } = feed;
  const { data: currencies = [] } = useCurrencies();
  const [mode, setMode] = useState<LoanMode>(readLoanMode(params.mode));
  const [offerId, setOfferId] = useState(params.offerId ?? null);
  const [amountText, setAmountText] = useState(params.amount ?? '');
  const [monthsText, setMonthsText] = useState(params.months ?? '');
  const [paymentText, setPaymentText] = useState(params.payment ?? '');
  const [rateText, setRateText] = useState('');
  const [manualCurrency, setManualCurrency] = useState<string | null>(params.currency ?? null);
  const [pickerVisible, setPickerVisible] = useState(false);
  const [planVisible, setPlanVisible] = useState(false);

  const offer = loans?.find(({ id }) => String(id) === offerId) ?? null;
  const currency = offer ? offer.currency : (manualCurrency ?? DENAR);
  const rate = offer ? offer.nominalRate : parseRate(rateText);
  const months = parseMonths(monthsText);
  const amount = parseAmount(amountText);
  const payment = parseAmount(paymentText);
  const hasRate = offer !== null || rate !== null;

  const check = checkCalculation(offer ?? manualLoanOffer(rate, currency), { amountText, monthsText });
  const errors = check.status === 'invalid' ? check.errors.filter((error) => error !== 'rateMissing' || offer !== null) : [];
  const notices = offer
    ? [singleRepaymentNotice(offer, t), rateChangeNotice(offer, t)].filter((notice) => notice !== null)
    : [];

  const borrowReady = payment !== null && months !== null;
  const borrow =
    !borrowReady || !hasRate
      ? null
      : offer
        ? borrowForOffer(offer, payment, months)
        : rate !== null
          ? borrowForRate(rate, payment, months)
          : null;
  const search =
    borrowReady && loans
      ? reverseSearch(loans, { payment, months, currency, loanType: null, neededAmount: null })
      : null;

  const monthsField = (
    <StepperField
      label={t.repaymentTermMonths}
      value={monthsText}
      onChange={setMonthsText}
      onStep={(direction) => setMonthsText(stepMonths(months, MONTH_STEP, direction, MAX_MONTHS))}
      isValid={months !== null && !errors.includes('termTooLong')}
      errorMessage={
        errors.includes('termTooLong')
          ? t.termTooLong(formatMonths(offer?.maxTermMonths ?? null, t))
          : t.enterMonths
      }
      suffix={t.monthsUnit}
      hint={months === null ? undefined : t.termInYearsHint(months)}
      integer
    />
  );

  return (
    <View style={styles.fill}>
      <Screen contentContainerStyle={styles.content}>
        <Segmented
          items={[
            { key: 'payment', label: t.howMuchWillIPay },
            { key: 'borrow', label: t.howMuchCanIBorrow },
          ]}
          value={mode}
          onChange={setMode}
        />
        {feed.isPending ? <LoadingSkeleton /> : null}
        {!feed.isPending && !loans ? <LoadError onRetry={feed.refetch} /> : null}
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

        {mode === 'payment' ? (
          <>
            <StepperField
              label={t.loanAmount}
              value={amountText}
              onChange={setAmountText}
              onStep={(direction) => setAmountText(stepAmount(amount, stepFor(currency, 10000, 500), direction))}
              isValid={amount !== null && !errors.includes('amountTooHigh')}
              errorMessage={
                errors.includes('amountTooHigh')
                  ? t.amountTooHigh(formatOfferAmount(offer?.maxAmount ?? null, currency, t))
                  : t.enterAmount
              }
              suffix={currency ?? undefined}
            />
            {monthsField}
            {offer && offer.nominalRate === null ? <Notice message={t.rateMissing} /> : null}
            {check.status === 'ready' ? (
              <ResultCard
                label={t.youPayMonthly}
                value={formatMoney(check.summary.monthlyPayment, currency, t)}
                rows={[
                  { label: t.youRepayTotal, value: formatMoney(check.summary.totalPaid, currency, t) },
                  { label: t.ofWhichInterest, value: formatMoney(check.summary.totalInterest, currency, t) },
                ]}
              />
            ) : null}
            {check.status === 'ready' ? (
              <Button title={t.showRepaymentPlan} variant="secondary" onPress={() => setPlanVisible(true)} />
            ) : null}
            {!hasRate ? <AppText muted>{t.enterRateFirst}</AppText> : null}
            {hasRate && check.status !== 'ready' && check.status !== 'invalid' ? (
              <AppText muted>{t.enterAmountAndMonths}</AppText>
            ) : null}
            {notices.map(({ message, quotes }) => (
              <Notice key={message} message={message} quotes={quotes} />
            ))}
          </>
        ) : (
          <>
            <StepperField
              label={t.affordablePayment}
              value={paymentText}
              onChange={setPaymentText}
              onStep={(direction) => setPaymentText(stepAmount(payment, stepFor(currency, 1000, 50), direction))}
              isValid={payment !== null}
              errorMessage={t.enterAmount}
              suffix={currency ?? undefined}
            />
            {monthsField}
            {borrow?.status === 'ready' ? (
              <ResultCard
                label={t.youCanBorrow}
                value={formatMoney(borrow.principal, currency, t)}
                rows={[
                  { label: t.youPayMonthly, value: formatMoney(payment, currency, t) },
                  { label: t.repaymentTerm, value: formatMonths(months, t) },
                ]}
                note={borrow.isCapped ? t.cappedAmount : undefined}
              />
            ) : null}
            {borrow && borrow.status !== 'ready' ? (
              <Notice message={borrowMessage(borrow, offer, t) ?? t.rateMissing} />
            ) : null}
            {!borrowReady ? <AppText muted>{t.enterPaymentAndMonths}</AppText> : null}
            {borrowReady && !hasRate ? <AppText muted>{t.enterRateFirst}</AppText> : null}
            {offer ? notices.map(({ message, quotes }) => (
              <Notice key={message} message={message} quotes={quotes} />
            )) : null}
            {search ? (
              <View style={styles.list}>
                <AppText variant="heading" accessibilityRole="header">
                  {t.offersWhereItWorks(search.matches.length)}
                </AppText>
                <AppText variant="caption" muted>
                  {t.reverseRateNotice}
                </AppText>
                {search.skipped > 0 ? (
                  <AppText variant="caption" muted>
                    {t.skippedOffers(search.skipped)}
                  </AppText>
                ) : null}
                {search.matches.length === 0 ? <AppText muted>{t.noMatchingOffers}</AppText> : null}
                {search.matches.map((match) => (
                  <ReverseCard
                    key={match.loan.id}
                    match={match}
                    onOpen={() => router.push({ pathname: '/loan/[id]', params: { id: String(match.loan.id) } })}
                    onCalculate={() => {
                      setOfferId(String(match.loan.id));
                      setAmountText(toAmountText(match.principal));
                      setMode('payment');
                    }}
                  />
                ))}
              </View>
            ) : null}
          </>
        )}
        {offer || (search && search.matches.length > 0) ? <SourceNote /> : null}
      </Screen>
      {offer ? <OfferActions offer={offer} /> : null}
      <AmortizationTable
        visible={planVisible}
        rows={planVisible && check.status === 'ready' ? amortizationSchedule({ principal: check.amount, annualRate: check.annualRate, months: check.months }) : []}
        onClose={() => setPlanVisible(false)}
      />
      <OfferPicker
        visible={pickerVisible}
        offers={loans ?? []}
        onSelect={({ id }) => setOfferId(String(id))}
        onClose={() => setPickerVisible(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  content: { gap: spacing.lg },
  list: { gap: spacing.md },
});
