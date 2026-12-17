import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import type { Deposit } from '@/api/types';
import { AppText } from '@/components/AppText';
import { BottomSheet } from '@/components/BottomSheet';
import { Button } from '@/components/Button';
import { DetailRow } from '@/components/DetailRow';
import { NumberField } from '@/components/NumberField';
import { formatMoney, formatMonths, formatOfferAmount } from '@/format/format';
import { parseAmount } from '@/format/parseInput';
import { useTexts, type Texts } from '@/i18n/language';
import { colors, radius, spacing } from '@/theme';

import { AppliedCard, EntryCard } from './CalculationCard';
import {
  checkDepositCalculation,
  depositUnavailable,
  paidInAdvanceQuotes,
  type DepositUnavailable,
} from './depositCalculation';
import { useOfferCalculations } from './OfferCalculationsProvider';

type DepositCalculatorProps = { offer: Deposit };

const unavailableText = (reason: DepositUnavailable, t: Texts): string =>
  ({
    sightDeposit: t.noEstimateSight,
    rateTypeMissing: t.noEstimateRateType,
    notFixedRate: t.noEstimateNotFixed,
    rateMissing: t.noEstimateRate,
    termMissing: t.noEstimateTerm,
    paidInAdvance: t.noEstimateInAdvance,
  })[reason];

export function DepositCalculator({ offer }: DepositCalculatorProps) {
  const t = useTexts();
  const calculations = useOfferCalculations();
  const [draft, setDraft] = useState<string | null>(null);
  const [infoVisible, setInfoVisible] = useState(false);
  const reason = depositUnavailable(offer);
  const result = calculations.appliedDeposit(offer);
  const pending = result ? null : calculations.pendingDeposit(offer);
  const check = draft === null ? null : checkDepositCalculation(offer, draft);
  const errors = check?.status === 'invalid' ? check.errors : [];
  const minAmount = formatOfferAmount(offer.minAmount, offer.currency, t);
  const pendingErrors = (amountText: string): string[] => {
    const carried = checkDepositCalculation(offer, amountText);
    return carried.status === 'invalid'
      ? carried.errors.map((error) => (error === 'belowMinimum' ? t.amountTooLow(minAmount) : t.enterAmount))
      : [];
  };

  const openEditor = () => setDraft(pending ?? calculations.depositDraft(offer));
  const discard = () => setDraft(null);
  const applyDraft = () => {
    if (draft !== null && check?.status === 'ready') {
      calculations.applyDeposit(offer, draft);
      setDraft(null);
    }
  };

  if (reason !== null) {
    const quotes = reason === 'paidInAdvance' ? paidInAdvanceQuotes(offer).map((quote) => t.quoted(quote)) : [];
    return <EntryCard title={t.estimateInterest} hint={[unavailableText(reason, t), ...quotes].join('\n')} />;
  }

  return (
    <View>
      {result ? (
        <AppliedCard
          label={t.estimatedInterest}
          value={formatMoney(result.summary.interest, result.currency, t)}
          columns={[
            { label: t.depositAmount, value: formatOfferAmount(result.amount, result.currency, t) },
            { label: t.term, value: formatMonths(result.months, t) },
          ]}
          onInfo={() => setInfoVisible(true)}
          onEdit={openEditor}
          onClear={() => calculations.clearDeposit(offer.id)}>
          <AppText variant="caption" muted>
            {t.grossNotice}
          </AppText>
        </AppliedCard>
      ) : pending ? (
        <EntryCard
          title={t.estimateInterest}
          hint={[
            t.carriedAmount(formatOfferAmount(parseAmount(pending), offer.currency, t)),
            ...pendingErrors(pending),
          ].join('\n')}
          onPress={openEditor}
        />
      ) : (
        <EntryCard title={t.estimateInterest} hint={t.estimateInterestHint} onPress={openEditor} />
      )}

      <BottomSheet
        visible={result !== null && infoVisible}
        title={t.estimatedInterest}
        onClose={() => setInfoVisible(false)}>
        {result ? (
          <View>
            <DetailRow label={t.grossInterest} value={formatMoney(result.summary.interest, result.currency, t)} strong />
            <DetailRow label={t.grossPayout} value={formatMoney(result.summary.payout, result.currency, t)} strong />
          </View>
        ) : null}
        <AppText>{t.depositResultNotice}</AppText>
        <AppText variant="caption" muted>
          {t.grossNotice}
        </AppText>
      </BottomSheet>

      <BottomSheet
        visible={draft !== null}
        title={t.estimateInterest}
        onClose={discard}
        footer={
          <>
            <Button title={t.back} variant="secondary" onPress={discard} />
            <Button title={t.apply} disabled={check?.status !== 'ready'} onPress={applyDraft} />
          </>
        }>
        <AppText variant="caption" muted>
          {t.depositLimits(formatMonths(offer.termMonths, t), minAmount)}
        </AppText>
        <NumberField
          label={t.depositAmount}
          value={draft ?? ''}
          onChange={setDraft}
          isValid={errors.length === 0}
          errorMessage={errors.includes('belowMinimum') ? t.amountTooLow(minAmount) : t.enterAmount}
          suffix={offer.currency ?? undefined}
        />
        {check?.status === 'empty' ? (
          <AppText muted accessibilityLiveRegion="polite">
            {t.enterSavingsAmount}
          </AppText>
        ) : null}
        {check?.status === 'ready' ? (
          <View style={styles.preview} accessibilityLiveRegion="polite">
            <AppText variant="label" muted>
              {t.estimatedInterest}
            </AppText>
            <AppText variant="title" color="navy">
              {formatMoney(check.summary.interest, check.currency, t)}
            </AppText>
            <AppText variant="caption" muted>
              {`${t.grossPayout}: ${formatMoney(check.summary.payout, check.currency, t)}`}
            </AppText>
          </View>
        ) : null}
        <AppText variant="caption" style={styles.notice}>
          {t.grossNotice}
        </AppText>
        {draft ? (
          <Button
            title={t.clear}
            accessibilityLabel={t.clearInputs}
            variant="secondary"
            onPress={() => {
              setDraft('');
              if (pending !== null) {
                calculations.clearDeposit(offer.id);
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
  notice: {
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
