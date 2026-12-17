import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import type { Loan } from '@/api/types';
import { AppText } from '@/components/AppText';
import { BottomSheet } from '@/components/BottomSheet';
import { Button } from '@/components/Button';
import { Chip } from '@/components/Chip';
import { DetailRow } from '@/components/DetailRow';
import { Notice } from '@/components/Notice';
import { NumberField } from '@/components/NumberField';
import { formatMoney, formatMonths, formatOfferAmount } from '@/format/format';
import { parseAmount, parseMonths } from '@/format/parseInput';
import { useTexts, type Texts } from '@/i18n/language';
import { colors, radius, spacing } from '@/theme';

import { AppliedCard, EntryCard } from './CalculationCard';
import { rateChangeNotice, singleRepaymentNotice } from './loanNotices';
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

const TERM_YEARS = [5, 10, 15, 20, 25, 30] as const;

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

function errorMessages(errors: readonly CalculationError[], offer: Loan, t: Texts): string[] {
  const maxAmount = formatOfferAmount(offer.maxAmount, offer.currency, t);
  const maxTerm = formatMonths(offer.maxTermMonths, t);
  return errors.map(
    (error) =>
      ({
        amountInvalid: t.enterAmount,
        monthsInvalid: t.enterMonths,
        amountTooHigh: t.amountTooHigh(maxAmount),
        termTooLong: t.termTooLong(maxTerm),
        rateMissing: t.rateMissing,
      })[error],
  );
}

function pendingHint(input: CalculationInput, offer: Loan, t: Texts): string {
  const amount = formatOfferAmount(parseAmount(input.amountText), offer.currency, t);
  const months = parseMonths(input.monthsText);
  const check = checkCalculation(offer, input);
  const carried =
    months === null ? t.carriedAmount(amount) : t.carriedAmountAndTerm(amount, formatMonths(months, t));
  const messages = check.status === 'needsMonths' ? [t.enterTermToo] : errorMessages(errorsOf(check), offer, t);
  return [carried, ...messages].join('\n');
}

export function OfferCalculator({ offer }: OfferCalculatorProps) {
  const t = useTexts();
  const calculations = useOfferCalculations();
  const [draft, setDraft] = useState<CalculationInput | null>(null);
  const [infoVisible, setInfoVisible] = useState(false);
  const result = calculations.applied(offer);
  const pending = result ? null : calculations.pending(offer);
  const indicative = isIndicative(offer);
  const notices = [singleRepaymentNotice(offer, t), rateChangeNotice(offer, t)].filter(
    (notice) => notice !== null,
  );

  const check = draft === null ? null : checkCalculation(offer, draft);
  const errors = check === null ? [] : errorsOf(check);
  const hint = check === null ? null : statusHint(check, t);
  const maxAmount = formatOfferAmount(offer.maxAmount, offer.currency, t);
  const maxTerm = formatMonths(offer.maxTermMonths, t);
  const termYears = TERM_YEARS.filter(
    (years) => offer.maxTermMonths === null || years * 12 <= offer.maxTermMonths,
  );

  const openEditor = () => setDraft(pending ?? calculations.draft(offer));
  const discard = () => setDraft(null);
  const applyDraft = () => {
    if (draft !== null && check?.status === 'ready') {
      calculations.apply(offer, draft);
      setDraft(null);
    }
  };
  const update = (change: Partial<CalculationInput>) =>
    setDraft((current) => ({ ...(current ?? emptyInput), ...change }));
  const amountError = errors.includes('amountTooHigh') ? t.amountTooHigh(maxAmount) : t.enterAmount;
  const monthsError = errors.includes('termTooLong') ? t.termTooLong(maxTerm) : t.enterMonths;

  return (
    <View>
      {result ? (
        <AppliedCard
          label={t.estimatedInitialPayment}
          value={formatMoney(result.summary.monthlyPayment, result.currency, t)}
          columns={[
            { label: t.loanAmount, value: formatOfferAmount(result.amount, result.currency, t) },
            { label: t.repaymentTerm, value: formatMonths(result.months, t) },
          ]}
          onInfo={() => setInfoVisible(true)}
          onEdit={openEditor}
          onClear={() => calculations.clear(offer.id)}>
          {indicative ? (
            <AppText variant="caption" muted>
              {t.indicativeShort}
            </AppText>
          ) : null}
        </AppliedCard>
      ) : pending ? (
        <EntryCard title={t.calculateInstallment} hint={pendingHint(pending, offer, t)} onPress={openEditor} />
      ) : (
        <EntryCard title={t.calculateInstallment} hint={t.calculateInstallmentHint} onPress={openEditor} />
      )}

      <BottomSheet
        visible={result !== null && infoVisible}
        title={t.estimatedInitialPayment}
        onClose={() => setInfoVisible(false)}>
        {result ? (
          <View>
            <DetailRow label={t.totalPaid} value={formatMoney(result.summary.totalPaid, result.currency, t)} strong />
            <DetailRow
              label={t.totalInterest}
              value={formatMoney(result.summary.totalInterest, result.currency, t)}
              strong
            />
          </View>
        ) : null}
        <AppText>{t.loanResultNotice}</AppText>
        {indicative ? (
          <AppText variant="caption" style={styles.indicative}>
            {t.indicativeNotice}
          </AppText>
        ) : null}
        {notices.map(({ message, quotes }) => (
          <Notice key={message} message={message} quotes={quotes} />
        ))}
      </BottomSheet>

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
          onChange={(amountText) => update({ amountText })}
          isValid={!errors.includes('amountInvalid') && !errors.includes('amountTooHigh')}
          errorMessage={amountError}
          suffix={offer.currency ?? undefined}
        />
        <NumberField
          label={t.repaymentTermMonths}
          value={draft?.monthsText ?? ''}
          onChange={(monthsText) => update({ monthsText })}
          isValid={!errors.includes('monthsInvalid') && !errors.includes('termTooLong')}
          errorMessage={monthsError}
          suffix={t.monthsUnit}
          integer
        />
        {termYears.length > 0 ? (
          <View style={styles.years}>
            {termYears.map((years) => (
              <Chip
                key={years}
                label={t.yearsShort(years)}
                accessibilityLabel={t.termInYears(years)}
                selected={draft?.monthsText.trim() === String(years * 12)}
                onPress={() => update({ monthsText: String(years * 12) })}
              />
            ))}
          </View>
        ) : null}
        {errors.includes('rateMissing') ? <Notice message={t.rateMissing} /> : null}
        {hint ? (
          <AppText muted accessibilityLiveRegion="polite">
            {hint}
          </AppText>
        ) : null}
        {check?.status === 'ready' ? (
          <View style={styles.preview} accessibilityLiveRegion="polite">
            <AppText variant="label" muted>
              {t.estimatedInitialPayment}
            </AppText>
            <AppText variant="title" color="navy">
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
            onPress={() => {
              setDraft(emptyInput);
              if (pending) {
                calculations.clear(offer.id);
              }
            }}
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
  years: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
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
    backgroundColor: colors.bgLight,
  },
});
