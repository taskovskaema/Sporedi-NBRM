import { StyleSheet, View } from 'react-native';

import { Term } from '@/glossary/Term';
import { colors, themed, spacing, useLargeText } from '@/theme';

type DetailRowProps = { label: string; value: string; strong?: boolean };

export function DetailRow({ label, value, strong = false }: DetailRowProps) {
  const largeText = useLargeText();
  return (
    <View style={[styles.row, largeText && styles.stacked]}>
      <Term variant="label" muted style={largeText ? null : styles.label}>
        {label}
      </Term>
      <Term variant={strong ? 'bodyStrong' : 'body'} style={largeText ? null : styles.value}>
        {value}
      </Term>
    </View>
  );
}

const styles = themed(() => StyleSheet.create({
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
}));
