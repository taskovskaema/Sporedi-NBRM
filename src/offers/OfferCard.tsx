import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import type { Offer } from '@/api/types';
import { AppText } from '@/components/AppText';
import { Badge } from '@/components/Badge';
import {
  formatDataDate,
  formatMonths,
  formatOfferAmount,
  formatRate,
} from '@/format/format';
import { Term } from '@/glossary/Term';
import { useTexts, type Texts } from '@/i18n/language';
import { colors, radius, spacing, useLargeText } from '@/theme';

import { depositTerm, loanBadges, offerTitle } from './labels';

type OfferCardProps = {
  offer: Offer;
  shortName: string | null;
  onPress: () => void;
  action?: ReactNode;
};

type Fact = { label: string; value: string };

function offerFacts(offer: Offer, t: Texts): Fact[] {
  return offer.kind === 'loan'
    ? [
        { label: t.totalCostRateCard, value: formatRate(offer.totalCostRate, t) },
        { label: t.maxTerm, value: formatMonths(offer.maxTermMonths, t) },
        { label: t.maxAmount, value: formatOfferAmount(offer.maxAmount, offer.currency, t) },
      ]
    : [
        { label: t.term, value: depositTerm(offer, t) },
        { label: t.minAmount, value: formatOfferAmount(offer.minAmount, offer.currency, t) },
      ];
}

export function OfferCard({ offer, shortName, onPress, action }: OfferCardProps) {
  const t = useTexts();
  const largeText = useLargeText();
  const badges = [
    offer.rateType ? t.rateBadge(offer.rateType) : null,
    offer.currency,
    ...(offer.kind === 'loan' ? loanBadges(offer, t) : []),
  ].filter((label): label is string => label !== null);

  return (
    <View style={styles.card}>
      <Pressable
        accessibilityRole="button"
        accessibilityHint={t.openDetailsHint}
        onPress={onPress}
        style={({ pressed }) => [styles.body, pressed && styles.pressed]}>
        <View style={largeText ? styles.stackedHeader : styles.header}>
          <View style={largeText ? styles.stackedNames : styles.names}>
            <AppText variant="heading" color="navy">
              {shortName ?? t.noData}
            </AppText>
            <AppText variant="caption" muted>
              {offer.bankName ?? t.noData}
            </AppText>
            <AppText variant="label">{offerTitle(offer, t)}</AppText>
          </View>
          <View style={largeText ? null : styles.rate}>
            <AppText variant="title" color="navy">
              {formatRate(offer.nominalRate, t)}
            </AppText>
            <Term variant="caption" muted>
              {t.nominalRateCard}
            </Term>
          </View>
        </View>
        <View style={styles.facts}>
          {offerFacts(offer, t).map(({ label, value }) => (
            <View key={label} style={styles.fact}>
              <Term variant="caption" muted>
                {label}
              </Term>
              <AppText variant="bodyStrong">{value}</AppText>
            </View>
          ))}
        </View>
        <View style={styles.badges}>
          {badges.map((label) => (
            <Badge key={label} label={label} />
          ))}
        </View>
        <AppText variant="caption" muted>
          {t.dataFrom(formatDataDate(offer.timestamp, t))}
        </AppText>
      </Pressable>
      {action}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    paddingHorizontal: spacing.lg,
    borderRadius: radius.lg,
    backgroundColor: colors.bgLight,
  },
  body: { gap: spacing.md, paddingVertical: spacing.lg },
  pressed: { opacity: 0.8 },
  header: { flexDirection: 'row', gap: spacing.md },
  stackedHeader: { gap: spacing.md },
  stackedNames: { gap: spacing.xs },
  names: { flex: 1, gap: spacing.xs },
  rate: { alignItems: 'flex-end' },
  facts: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: spacing.lg,
    rowGap: spacing.sm,
    paddingTop: spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.gold,
  },
  fact: { flexGrow: 1 },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
});
