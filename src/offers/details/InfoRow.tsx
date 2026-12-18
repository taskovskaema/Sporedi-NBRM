import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Term } from '@/glossary/Term';
import { useTexts } from '@/i18n/language';
import { colors, themed, spacing, useLargeText } from '@/theme';

type InfoRowProps = { label: string; value: string; quotes?: readonly string[]; divider?: boolean };

export function InfoRow({ label, value, quotes = [], divider = true }: InfoRowProps) {
  const t = useTexts();
  const largeText = useLargeText();
  return (
    <View style={[styles.container, divider && styles.divider]}>
      <View style={[styles.row, largeText && styles.stacked]}>
        <Term variant="body" muted style={largeText ? null : styles.label}>
          {label}
        </Term>
        <Term variant="bodyStrong" style={largeText ? null : styles.value}>
          {value}
        </Term>
      </View>
      {quotes.map((quote) => (
        <AppText key={quote} variant="caption" muted style={largeText ? null : styles.quote}>
          {t.quoted(quote)}
        </AppText>
      ))}
    </View>
  );
}

const styles = themed(() => StyleSheet.create({
  container: { gap: spacing.xs, paddingVertical: spacing.md },
  divider: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.goldOlive,
  },
  row: { flexDirection: 'row', alignItems: 'baseline', columnGap: spacing.md, rowGap: spacing.xs },
  stacked: { flexDirection: 'column', alignItems: 'stretch' },
  label: { flex: 1 },
  value: { flex: 1, textAlign: 'right' },
  quote: { textAlign: 'right' },
}));
