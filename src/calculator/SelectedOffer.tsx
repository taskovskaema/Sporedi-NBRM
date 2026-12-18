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
import { colors, themed, minTouchSize, radius, spacing } from '@/theme';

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
          <AppText variant="label" color="navy">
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
          style={styles.change}>
          <AppText variant="label" color="link">
            {offer ? t.changeShort : t.chooseOffer}
          </AppText>
        </Pressable>
      </View>
      {offer ? (
        <View style={styles.rateRow}>
          <AppText variant="title" color="navy">
            {formatRate(offer.nominalRate, t)}
          </AppText>
          <AppText variant="caption" muted style={styles.text}>
            {offer.rateType ?? t.noData}
          </AppText>
          {offer.rateType === publishedRateTypes.fixed ? (
            <View style={styles.fixed}>
              <AppIcon name="fixedRate" size={16} color={colors.text} />
              <AppText variant="caption">{t.rateDoesNotChange}</AppText>
            </View>
          ) : null}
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
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.bgLight,
  },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  text: { flex: 1 },
  change: { minHeight: minTouchSize, justifyContent: 'center', paddingHorizontal: spacing.xs },
  rateRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: spacing.sm },
  fixed: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
}));
