import { StyleSheet, View } from 'react-native';

import { publishedRateTypes } from '@/api/rateTypes';
import type { Offer } from '@/api/types';
import { AppText } from '@/components/AppText';
import { DetailRow } from '@/components/DetailRow';
import { SourceNote } from '@/components/SourceNote';
import {
  formatDataDate,
  formatMonths,
  formatNumber,
  formatOfferAmount,
  formatRate,
} from '@/format/format';
import { useTexts } from '@/i18n/language';
import { depositTerm, offerTitle } from '@/offers/labels';
import { colors, themed, radius, spacing } from '@/theme';

import { AnalysisRow } from './AnalysisRow';
import { analyzeOffer, costDifference } from './analyzeOffer';
import { RatePeriodsBar } from './RatePeriodsBar';

function CostRows({ offer }: { offer: Offer }) {
  const t = useTexts();
  if (offer.kind === 'deposit') {
    return (
      <View>
        <DetailRow label={t.term} value={depositTerm(offer, t)} />
        <DetailRow
          label={t.minDeposit}
          value={formatOfferAmount(offer.minAmount, offer.currency, t)}
        />
      </View>
    );
  }
  const difference = costDifference(offer);
  return (
    <View style={styles.section}>
      <View>
        <DetailRow
          label={t.nominalRate}
          value={formatRate(offer.nominalRate, t)}
        />
        <DetailRow
          label={t.totalCostRate}
          value={formatRate(offer.totalCostRate, t)}
        />
        <DetailRow
          label={t.costDifference}
          value={difference === null ? t.noData : `${formatNumber(difference, t)} ${t.percentagePoints}`}
          strong
        />
        <DetailRow label={t.maxTerm} value={formatMonths(offer.maxTermMonths, t)} />
        <DetailRow
          label={t.maxAmount}
          value={formatOfferAmount(offer.maxAmount, offer.currency, t)}
        />
      </View>
      {difference !== null && difference < 0 ? (
        <AppText variant="caption">
          {t.costBelowNominal}
        </AppText>
      ) : null}
    </View>
  );
}

export function OfferAnalysis({ offer }: { offer: Offer }) {
  const t = useTexts();
  return (
    <>
      <View style={styles.hero}>
        <AppText variant="label" color="white">
          {offer.bankName ?? t.noData} · {offerTitle(offer, t)}
        </AppText>
        <AppText variant="display" color="gold">
          {formatRate(offer.nominalRate, t)}
        </AppText>
        <AppText variant="label" color="white">
          {offer.rateType === publishedRateTypes.combined
            ? t.initialRate
            : t.nominalRate}
        </AppText>
      </View>

      {offer.kind === 'loan' ? (
        <View style={styles.section}>
          <AppText variant="heading" accessibilityRole="header">
            {t.ratePeriods}
          </AppText>
          <RatePeriodsBar loan={offer} />
        </View>
      ) : null}

      <CostRows offer={offer} />

      <View>
        <AppText variant="heading" accessibilityRole="header">
          {t.importantTerms}
        </AppText>
        {t.quotesLanguage ? (
          <AppText variant="caption" muted>
            {t.quotesLanguage}
          </AppText>
        ) : null}
        {analyzeOffer(offer, t).map((item) => (
          <AnalysisRow key={item.title} item={item} />
        ))}
      </View>

      <AppText variant="caption" muted>
        {t.analysisNotice(formatDataDate(offer.timestamp, t))}
      </AppText>
      <SourceNote />
    </>
  );
}

const styles = themed(() => StyleSheet.create({
  hero: {
    gap: spacing.xs,
    padding: spacing.lg,
    borderRadius: radius.lg,
    backgroundColor: colors.primaryDeep,
  },
  section: { gap: spacing.sm },
}));
