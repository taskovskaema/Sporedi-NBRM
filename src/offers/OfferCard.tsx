import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import type { Offer } from '@/api/types';
import { AppText } from '@/components/AppText';
import { Term } from '@/glossary/Term';
import { useTexts } from '@/i18n/language';
import { SaveToggle } from '@/saved/SaveToggle';
import { colors, fonts, radius, spacing, useLargeText } from '@/theme';

import { BankLogo } from './BankLogo';
import { cardFacts, cardFooter, cardTitle } from './labels';
import { useBankDirectory } from './useBankDirectory';

type OfferCardProps = {
  offer: Offer;
  onPress: () => void;
  action?: ReactNode;
};

export function OfferCard({ offer, onPress, action }: OfferCardProps) {
  const t = useTexts();
  const largeText = useLargeText();
  const { findBank } = useBankDirectory();
  const bank = findBank(offer.bankName);
  const bankName = offer.bankName ?? t.noData;
  const title = cardTitle(offer, t);
  const facts = cardFacts(offer, t);
  const footer = cardFooter(offer, t);
  const summary = [bankName, title, ...facts.map(({ label, value }) => `${label}: ${value}`), footer].join(
    ', ',
  );

  return (
    <View style={styles.card}>
      <View style={largeText ? styles.topStacked : styles.top}>
        <Pressable
          onPress={onPress}
          accessible={false}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={({ pressed }) => [styles.bankName, pressed && styles.pressed]}>
          <AppText variant="caption" muted>
            {bankName}
          </AppText>
        </Pressable>
        <View style={styles.actions}>
          <SaveToggle offer={offer} />
          {action}
        </View>
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={summary}
        accessibilityHint={t.openDetailsHint}
        onPress={onPress}
        style={({ pressed }) => pressed && styles.pressed}>
        <AppText variant="heading" color="navy" style={[styles.bold, styles.title]}>
          {title}
        </AppText>
        <View style={largeText ? styles.middleStacked : styles.middle}>
          <View style={[styles.facts, largeText ? styles.factsStacked : styles.factsRow]}>
            {facts.map(({ label, value }) => (
              <View key={label} style={styles.fact}>
                <Term variant="caption" muted>
                  {label}
                </Term>
                <AppText variant="heading" color="navy" style={styles.bold}>
                  {value}
                </AppText>
              </View>
            ))}
          </View>
          <BankLogo bankId={bank?.id} fallbackName={bank?.shortName ?? bankName} />
        </View>
        <View style={styles.footer}>
          <AppText variant="caption">{footer}</AppText>
        </View>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    overflow: 'hidden',
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
  },
  pressed: { opacity: 0.8 },
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingTop: spacing.md,
    paddingHorizontal: spacing.lg,
  },
  topStacked: { gap: spacing.xs, paddingTop: spacing.md, paddingHorizontal: spacing.lg },
  bankName: { flexGrow: 1, flexShrink: 1 },
  actions: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  title: { paddingHorizontal: spacing.lg, paddingTop: spacing.xs },
  bold: { fontFamily: fonts.bold },
  middle: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
    padding: spacing.lg,
    paddingTop: spacing.md,
  },
  middleStacked: {
    flexDirection: 'column-reverse',
    alignItems: 'flex-start',
    gap: spacing.md,
    padding: spacing.lg,
    paddingTop: spacing.md,
  },
  factsRow: { flex: 1 },
  factsStacked: { alignSelf: 'stretch' },
  facts: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: spacing.lg,
    rowGap: spacing.md,
  },
  fact: { flexGrow: 1, flexBasis: 88, gap: 2 },
  footer: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    backgroundColor: colors.bgLight,
  },
});
