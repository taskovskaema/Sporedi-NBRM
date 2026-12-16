import { StyleSheet, View } from 'react-native';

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
  NO_DATA,
} from '@/format/format';
import { depositTerm, offerTitle } from '@/offers/labels';
import { colors, radius, spacing } from '@/theme';

import { AnalysisRow } from './AnalysisRow';
import { analyzeOffer, costDifference } from './analyzeOffer';
import { RatePeriodsBar } from './RatePeriodsBar';

function CostRows({ offer }: { offer: Offer }) {
  if (offer.kind === 'deposit') {
    return (
      <View>
        <DetailRow label="Рок" value={depositTerm(offer)} />
        <DetailRow
          label="Минимален износ на депозит"
          value={formatOfferAmount(offer.minAmount, offer.currency)}
        />
      </View>
    );
  }
  const difference = costDifference(offer);
  return (
    <View style={styles.section}>
      <View>
        <DetailRow
          label="Номинална каматна стапка"
          value={formatRate(offer.nominalRate)}
        />
        <DetailRow
          label="Стапка на вкупни трошоци (ГСТ)"
          value={formatRate(offer.totalCostRate)}
        />
        <DetailRow
          label="Разлика поради трошоци"
          value={difference === null ? NO_DATA : `${formatNumber(difference)} п.п.`}
          strong
        />
        <DetailRow label="Максимален рок" value={formatMonths(offer.maxTermMonths)} />
        <DetailRow
          label="Најголем износ"
          value={formatOfferAmount(offer.maxAmount, offer.currency)}
        />
      </View>
      {difference !== null && difference < 0 ? (
        <AppText variant="caption">
          Институцијата објавила ГСТ пониска од номиналната стапка. Проверете со институцијата.
        </AppText>
      ) : null}
    </View>
  );
}

export function OfferAnalysis({ offer }: { offer: Offer }) {
  return (
    <>
      <View style={styles.hero}>
        <AppText variant="label" color="white">
          {offer.bankName ?? NO_DATA} · {offerTitle(offer)}
        </AppText>
        <AppText variant="display" color="gold">
          {formatRate(offer.nominalRate)}
        </AppText>
        <AppText variant="label" color="white">
          {offer.rateType === 'Комбинирана'
            ? 'Почетна каматна стапка'
            : 'Номинална каматна стапка'}
        </AppText>
      </View>

      {offer.kind === 'loan' ? (
        <View style={styles.section}>
          <AppText variant="heading" accessibilityRole="header">
            Каматни периоди
          </AppText>
          <RatePeriodsBar loan={offer} />
        </View>
      ) : null}

      <CostRows offer={offer} />

      <View>
        <AppText variant="heading" accessibilityRole="header">
          Важни услови
        </AppText>
        {analyzeOffer(offer).map((item) => (
          <AnalysisRow key={item.title} item={item} />
        ))}
      </View>

      <AppText variant="caption" muted>
        Податоци од {formatDataDate(offer.timestamp)}. Анализата ги прикажува само објавените
        податоци и не е совет.
      </AppText>
      <SourceNote />
    </>
  );
}

const styles = StyleSheet.create({
  hero: {
    gap: spacing.xs,
    padding: spacing.lg,
    borderRadius: radius.lg,
    backgroundColor: colors.navyDeep,
  },
  section: { gap: spacing.sm },
});
