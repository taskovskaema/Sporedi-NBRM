import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { useTexts } from '@/i18n/language';
import { colors, themed, radius, spacing } from '@/theme';

import { AppIcon } from './AppIcon';
import { AppText } from './AppText';

type NoticeProps = { message: string; quotes?: readonly string[]; children?: ReactNode };

export function Notice({ message, quotes = [], children }: NoticeProps) {
  const t = useTexts();
  return (
    <View style={styles.container} accessibilityLiveRegion="polite">
      <AppIcon name="warning" size={20} />
      <View style={styles.body}>
        <AppText variant="label">{message}</AppText>
        {quotes.map((quote) => (
          <AppText key={quote} variant="caption">
            {t.quoted(quote)}
          </AppText>
        ))}
        {children}
      </View>
    </View>
  );
}

const styles = themed(() => StyleSheet.create({
  container: {
    flexDirection: 'row',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.gold,
    backgroundColor: colors.surface,
  },
  body: { flex: 1, gap: spacing.xs },
}));
