import type { ReactNode } from 'react';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';

import type { Offer } from '@/api/types';
import { AppIcon } from '@/components/AppIcon';
import { AppText } from '@/components/AppText';
import { breakAfterHyphens } from '@/format/format';
import { Term } from '@/glossary/Term';
import { useTexts } from '@/i18n/language';
import { SaveToggle } from '@/saved/SaveToggle';
import { colors, fonts, themed, radius, spacing } from '@/theme';

import { BankLogo } from './BankLogo';
import { cardFacts, cardFooter, cardTitle } from './labels';
import { useBankDirectory } from './useBankDirectory';

const NARROW_WIDTH = 340;
const STACKED_FONT_SCALE = 1.35;

type OfferCardProps = {
  offer: Offer;
  onPress: () => void;
  accessibilityHint?: string;
  disabledReason?: string | null;
  children?: ReactNode;
};

export function OfferCard({
  offer,
  onPress,
  accessibilityHint,
  disabledReason = null,
  children,
}: OfferCardProps) {
  const t = useTexts();
  const { width, fontScale } = useWindowDimensions();
  const stacked = width < NARROW_WIDTH || fontScale > STACKED_FONT_SCALE;
  const { findBank } = useBankDirectory();
  const bank = findBank(offer.bankName);
  const bankName = offer.bankName ?? t.noData;
  const title = cardTitle(offer, t);
  const facts = cardFacts(offer, t);
  const footer = cardFooter(offer, t);
  const disabled = disabledReason !== null;
  const summary = [
    `${bankName}, ${title}`,
    ...facts.map(({ label, value }) => `${label}: ${value}`),
    footer.rateType,
    footer.detail,
    ...(disabledReason === null ? [] : [disabledReason]),
  ]
    .map((part) => part.replace(/\.$/, ''))
    .join('. ');

  return (
    <View style={styles.card}>
      <Pressable
        onPress={onPress}
        disabled={disabled}
        accessibilityRole="button"
        accessibilityState={{ disabled }}
        accessibilityLabel={summary}
        accessibilityHint={accessibilityHint ?? t.openDetailsHint}
        style={({ pressed }) => [styles.content, disabled && styles.disabled, pressed && styles.pressed]}>
        <View style={styles.header}>
          <BankLogo bankId={bank?.id} fallbackName={bank?.shortName ?? bankName} size="row" />
          <View style={styles.bankText}>
            <AppText variant="heading" color="navy" style={styles.bold}>
              {bankName}
            </AppText>
            <AppText variant="caption" muted>
              {breakAfterHyphens(title)}
            </AppText>
          </View>
        </View>

        {disabledReason === null ? null : (
          <AppText variant="label" color="navy" style={styles.reason}>
            {disabledReason}
          </AppText>
        )}

        {stacked ? (
          <View style={styles.stackedMetrics}>
            {facts.map(({ label, value }) => (
              <View key={label} style={styles.stackedMetric}>
                <Term variant="caption" muted>
                  {label}
                </Term>
                <AppText variant="title" color="navy" style={styles.value}>
                  {value}
                </AppText>
              </View>
            ))}
          </View>
        ) : (
          <View style={styles.metrics}>
            <View style={styles.metricRow}>
              {facts.map(({ label }) => (
                <View key={label} style={styles.column}>
                  <Term variant="caption" muted>
                    {label}
                  </Term>
                </View>
              ))}
            </View>
            <View style={styles.metricRow}>
              {facts.map(({ label, value }) => (
                <View key={label} style={styles.column}>
                  <AppText
                    variant="title"
                    color="navy"
                    numberOfLines={1}
                    adjustsFontSizeToFit
                    minimumFontScale={0.6}
                    style={styles.value}>
                    {value}
                  </AppText>
                </View>
              ))}
            </View>
          </View>
        )}

        <View style={styles.divider} />

        <View style={styles.footer}>
          <View style={styles.footerInfo}>
            <View style={styles.rateChip}>
              {footer.isFixed ? <AppIcon name="fixedRate" size={16} color={colors.text} /> : null}
              <AppText variant="caption" style={styles.footerText}>
                {footer.rateType}
              </AppText>
            </View>
            <View style={styles.dot} />
            <AppText variant="caption" style={styles.footerText}>
              {footer.detail}
            </AppText>
          </View>
          <AppIcon name="chevronRight" size={22} color={colors.text} />
        </View>
      </Pressable>

      {children ? <View style={styles.extra}>{children}</View> : null}

      <View style={styles.save}>
        <SaveToggle offer={offer} />
      </View>
    </View>
  );
}

const styles = themed(() => StyleSheet.create({
  card: {
    overflow: 'hidden',
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  content: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
    paddingBottom: spacing.md,
  },
  pressed: { backgroundColor: colors.bgLight },
  disabled: { opacity: 0.5 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingRight: 44,
  },
  bankText: { flex: 1, minWidth: 0 },
  bold: { fontFamily: fonts.bold },
  reason: { marginTop: spacing.sm },
  extra: { paddingHorizontal: spacing.md, paddingBottom: spacing.md },
  save: { position: 'absolute', top: spacing.xs, right: spacing.xs },
  metrics: { marginTop: spacing.lg, gap: spacing.xs },
  metricRow: { flexDirection: 'row', gap: spacing.sm },
  column: { flex: 1, minWidth: 0 },
  value: { fontFamily: fonts.bold, fontVariant: ['tabular-nums'] },
  stackedMetrics: { marginTop: spacing.md, gap: spacing.sm },
  stackedMetric: { gap: 2 },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.border,
    marginTop: spacing.md,
    marginBottom: spacing.sm,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.xs,
  },
  footerInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  rateChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    maxWidth: '100%',
    paddingHorizontal: spacing.sm,
    paddingVertical: 6,
    borderRadius: radius.pill,
    backgroundColor: colors.bgLight,
  },
  dot: { width: 4, height: 4, borderRadius: 2, backgroundColor: colors.text },
  footerText: { flexShrink: 1 },
}));
