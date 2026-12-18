import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { publishedRateTypes } from '@/api/rateTypes';
import type { Offer } from '@/api/types';
import { AppIcon } from '@/components/AppIcon';
import { AppText } from '@/components/AppText';
import { formatRate } from '@/format/format';
import { useTexts } from '@/i18n/language';
import { BankLogo } from '@/offers/BankLogo';
import { cardTitle } from '@/offers/labels';
import { useBankDirectory } from '@/offers/useBankDirectory';
import { colors, fonts, themed, minTouchSize, radius, spacing } from '@/theme';

type SelectedOfferProps = {
  offer: Offer | null;
  onChange: () => void;
  children?: ReactNode;
};

export function SelectedOffer({ offer, onChange, children }: SelectedOfferProps) {
  const t = useTexts();
  const { findBank } = useBankDirectory();
  const bank = offer ? findBank(offer.bankName) : undefined;

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        {offer ? (
          <BankLogo bankId={bank?.id} fallbackName={bank?.shortName ?? offer.bankName ?? t.noData} size="row" />
        ) : null}
        <View style={styles.text}>
          <AppText variant="bodyStrong" color="navyDeep">
            {offer ? (offer.bankName ?? t.noData) : t.ownRateTitle}
          </AppText>
          <AppText variant="caption" muted>
            {offer ? cardTitle(offer, t) : t.ownRateHint}
          </AppText>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={offer ? t.changeOffer : t.chooseOffer}
          onPress={onChange}
          style={({ pressed }) => [styles.change, pressed && styles.pressed]}>
          <AppText variant="label" color="navy" style={styles.bold}>
            {offer ? t.changeShort : t.chooseOffer}
          </AppText>
        </Pressable>
      </View>
      {offer ? (
        <View style={styles.rateRow}>
          <AppText variant="bodyStrong" color="navyDeep">
            {t.interestLabel(formatRate(offer.nominalRate, t))}
          </AppText>
          {offer.rateType === publishedRateTypes.fixed ? (
            <View style={styles.fixed}>
              <AppIcon name="fixedRate" size={16} color={colors.text} />
              <AppText variant="caption">{t.rateDoesNotChange}</AppText>
            </View>
          ) : (
            <AppText variant="caption" muted style={styles.text}>
              {offer.rateType ?? t.noData}
            </AppText>
          )}
        </View>
      ) : null}
      {children}
    </View>
  );
}

const styles = themed(() => StyleSheet.create({
  card: {
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    boxShadow: '0px 4px 14px rgba(1, 36, 82, 0.08)',
  },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  text: { flex: 1 },
  change: {
    minHeight: minTouchSize - 4,
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    borderRadius: radius.pill,
    borderWidth: 1.5,
    borderColor: colors.navy,
  },
  pressed: { opacity: 0.7 },
  bold: { fontFamily: fonts.bold },
  rateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.line,
  },
  fixed: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
}));
