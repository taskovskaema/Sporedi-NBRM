import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import type { Loan } from '@/api/types';
import { AppIcon } from '@/components/AppIcon';
import { AppText } from '@/components/AppText';
import { BottomSheet } from '@/components/BottomSheet';
import { Button } from '@/components/Button';
import { DetailRow } from '@/components/DetailRow';
import { Notice } from '@/components/Notice';
import { NumberField } from '@/components/NumberField';
import { formatMoney, formatMonths, formatOfferAmount } from '@/format/format';
import { useTexts, type Texts } from '@/i18n/language';
import { colors, minTouchSize, radius, spacing } from '@/theme';

import { rateChangeNotice, singleRepaymentNotice } from './loanNotices';
import { LoanResult } from './LoanResult';
import {
  checkCalculation,
  emptyInput,
  isIndicative,
  type CalculationCheck,
  type CalculationError,
  type CalculationInput,
} from './offerCalculation';
import { useOfferCalculations } from './OfferCalculationsProvider';

type OfferCalculatorProps = { offer: Loan };

const errorsOf = (check: CalculationCheck): CalculationError[] =>
  check.status === 'invalid' ? check.errors : [];

function statusHint(check: CalculationCheck, t: Texts): string | null {
  if (check.status === 'empty') {
    return t.enterAmountAndTerm;
  }
  if (check.status === 'needsMonths') {
    return t.enterTermToo;
  }
  if (check.status === 'needsAmount') {
    return t.enterAmountToo;
  }
  return null;
}

export function OfferCalculator({ offer }: OfferCalculatorProps) {
  const t = useTexts();
  const calculations = useOfferCalculations();
  const [draft, setDraft] = useState<CalculationInput | null>(null);
  const result = calculations.applied(offer);
  const indicative = isIndicative(offer);
  const paymentLabel = indicative ? t.initialPayment : t.monthlyPayment;
  const notices = [singleRepaymentNotice(offer, t), rateChangeNotice(offer, t)].filter(
    (notice) => notice !== null,
  );

  const check = draft === null ? null : checkCalculation(offer, draft);
  const errors = check === null ? [] : errorsOf(check);
  const hint = check === null ? null : statusHint(check, t);
  const maxAmount = formatOfferAmount(offer.maxAmount, offer.currency, t);
  const maxTerm = formatMonths(offer.maxTermMonths, t);

  const openEditor = () => setDraft(calculations.draft(offer));
  const discard = () => setDraft(null);
  const applyDraft = () => {
    if (draft !== null && check?.status === 'ready') {
      calculations.apply(offer, draft);
      setDraft(null);
    }
  };
  const amountError = errors.includes('amountTooHigh') ? t.amountTooHigh(maxAmount) : t.enterAmount;
  const monthsError = errors.includes('termTooLong') ? t.termTooLong(maxTerm) : t.enterMonths;

  return (
    <View style={styles.container}>
      {result ? (
        <View style={styles.box}>
          <AppText variant="heading" accessibilityRole="header">
            {t.yourCalculation}
          </AppText>
          <View>
            <DetailRow
              label={t.loanAmount}
              value={formatOfferAmount(result.amount, result.currency, t)}
              strong
            />
            <DetailRow label={t.repaymentTerm} value={formatMonths(result.months, t)} strong />
          </View>
          <LoanResult
            terms={{ principal: result.amount, annualRate: result.annualRate, months: result.months }}
            currency={result.currency}
            paymentLabel={indicative ? t.initialPayment : undefined}
          />
          {indicative ? (
            <AppText variant="caption" style={styles.indicative}>
              {t.indicativeNotice}
            </AppText>
          ) : null}
          {notices.map(({ message, quotes }) => (
            <Notice key={message} message={message} quotes={quotes} />
          ))}
          <View style={styles.actions}>
            <Button title={t.changeCalculation} icon="edit" variant="secondary" onPress={openEditor} />
            <Button
              title={t.clear}
              accessibilityLabel={t.clearCalculation}
              variant="secondary"
              onPress={() => calculations.clear(offer.id)}
            />
          </View>
        </View>
      ) : (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t.calculateInstallment}
          accessibilityHint={t.calculateInstallmentHint}
          onPress={openEditor}
          style={({ pressed }) => [styles.box, styles.entry, pressed && styles.pressed]}>
          <View style={styles.tile}>
            <AppIcon name="calculator" size={24} />
          </View>
          <View style={styles.entryText}>
            <AppText variant="label" color="navy">
              {t.calculateInstallment}
            </AppText>
            <AppText variant="caption" muted>
              {t.calculateInstallmentHint}
            </AppText>
          </View>
          <AppIcon name="chevronRight" size={20} />
        </Pressable>
      )}

      <BottomSheet
        visible={draft !== null}
        title={t.calculateInstallment}
        onClose={discard}
        footer={
          <>
            <Button title={t.back} variant="secondary" onPress={discard} />
            <Button title={t.apply} disabled={check?.status !== 'ready'} onPress={applyDraft} />
          </>
        }>
        <AppText variant="caption" muted>
          {t.offerLimits(maxAmount, maxTerm)}
        </AppText>
        <NumberField
          label={t.loanAmount}
          value={draft?.amountText ?? ''}
          onChange={(amountText) => setDraft((current) => ({ ...(current ?? emptyInput), amountText }))}
          isValid={!errors.includes('amountInvalid') && !errors.includes('amountTooHigh')}
          errorMessage={amountError}
          suffix={offer.currency ?? undefined}
        />
        <NumberField
          label={t.repaymentTermMonths}
          value={draft?.monthsText ?? ''}
          onChange={(monthsText) => setDraft((current) => ({ ...(current ?? emptyInput), monthsText }))}
          isValid={!errors.includes('monthsInvalid') && !errors.includes('termTooLong')}
          errorMessage={monthsError}
          suffix={t.monthsUnit}
          integer
        />
        {errors.includes('rateMissing') ? <Notice message={t.rateMissing} /> : null}
        {hint ? (
          <AppText muted accessibilityLiveRegion="polite">
            {hint}
          </AppText>
        ) : null}
        {check?.status === 'ready' ? (
          <View style={styles.preview} accessibilityLiveRegion="polite">
            <AppText variant="label" color="white">
              {paymentLabel}
            </AppText>
            <AppText variant="title" color="gold">
              {formatMoney(check.summary.monthlyPayment, check.currency, t)}
            </AppText>
          </View>
        ) : null}
        {indicative ? (
          <AppText variant="caption" style={styles.indicative}>
            {t.indicativeNotice}
          </AppText>
        ) : null}
        {draft !== null && (draft.amountText !== '' || draft.monthsText !== '') ? (
          <Button
            title={t.clear}
            accessibilityLabel={t.clearInputs}
            variant="secondary"
            onPress={() => setDraft(emptyInput)}
          />
        ) : null}
        <AppText variant="caption" muted>
          {t.calculationApplyHint}
        </AppText>
      </BottomSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: spacing.md },
  box: {
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.lg,
    backgroundColor: colors.bgLight,
  },
  entry: { flexDirection: 'row', alignItems: 'center' },
  entryText: { flex: 1, gap: spacing.xs },
  tile: {
    width: minTouchSize,
    height: minTouchSize,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
    backgroundColor: colors.white,
  },
  pressed: { opacity: 0.7 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  indicative: {
    padding: spacing.md,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.gold,
    backgroundColor: colors.white,
  },
  preview: {
    gap: spacing.xs,
    padding: spacing.lg,
    borderRadius: radius.lg,
    backgroundColor: colors.navyDeep,
  },
});
