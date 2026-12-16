import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { colors, spacing, useLargeText } from '@/theme';

import { AppText } from './AppText';

type DetailRowProps = { label: ReactNode; value: string; strong?: boolean };

export function DetailRow({ label, value, strong = false }: DetailRowProps) {
  const largeText = useLargeText();
  return (
    <View style={[styles.row, largeText && styles.stacked]}>
      <AppText variant="label" muted style={largeText ? null : styles.label}>
        {label}
      </AppText>
      <AppText variant={strong ? 'bodyStrong' : 'body'} style={largeText ? null : styles.value}>
        {value}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'baseline',
    columnGap: spacing.md,
    rowGap: spacing.xs,
    paddingVertical: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.goldOlive,
  },
  stacked: { flexDirection: 'column', alignItems: 'stretch' },
  label: { flex: 1 },
  value: { flex: 1, textAlign: 'right' },
});
