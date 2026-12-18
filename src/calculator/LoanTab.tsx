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
import { amortizationSchedule } from '@/finance/loan';
import { DENAR, formatMoney, formatMonths, formatNumber, formatOfferAmount } from '@/format/format';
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
import { CalcHero } from './CalcHero';
import { ApproximateNote, CalcIntro, unitOf } from './CalcIntro';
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
      label={t.monthsQuestion}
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
        {mode === 'payment' ? (
          !hasRate ? (
            <CalcHero state="empty" title={t.chooseOffer} onChoose={() => setPickerVisible(true)} />
          ) : check.status === 'ready' ? (
            <CalcHero
              state="result"
              label={t.youPayMonthly}
              value={formatNumber(check.summary.monthlyPayment, t, 0)}
              unit={unitOf(currency, t)}
              rows={[
                { label: t.youRepayTotal, value: formatMoney(check.summary.totalPaid, currency, t, 0) },
                { label: t.ofWhichInterest, value: formatMoney(check.summary.totalInterest, currency, t, 0) },
              ]}
            />
          ) : (
            <CalcHero state="pending" label={t.youPayMonthly} message={t.enterAmountAndMonths} />
          )
        ) : !hasRate ? (
          <CalcHero state="empty" title={t.chooseOffer} onChoose={() => setPickerVisible(true)} />
        ) : borrow?.status === 'ready' ? (
          <CalcHero
            state="result"
            label={t.youCanBorrow}
            value={formatNumber(borrow.principal, t, 0)}
            unit={unitOf(currency, t)}
            rows={[
              { label: t.youPayMonthly, value: formatMoney(payment, currency, t, 0) },
              { label: t.repaymentTerm, value: formatMonths(months, t) },
            ]}
            note={borrow.isCapped ? t.cappedAmount : undefined}
          />
        ) : (
          <CalcHero state="pending" label={t.youCanBorrow} message={t.enterPaymentAndMonths} />
        )}
        {!hasRate ? <CalcIntro message={t.calcEmptyLoan} /> : null}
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
              label={t.loanAmountQuestion}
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
              <Button title={t.showRepaymentPlan} variant="secondary" onPress={() => setPlanVisible(true)} />
            ) : null}
            <ApproximateNote message={t.approximateCalculation} />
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
            {borrow && borrow.status !== 'ready' ? (
              <Notice message={borrowMessage(borrow, offer, t) ?? t.rateMissing} />
            ) : null}
            <ApproximateNote message={t.approximateCalculation} />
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
