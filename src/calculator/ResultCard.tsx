import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { DetailRow } from '@/components/DetailRow';
import { useTexts } from '@/i18n/language';
import { colors, themed, radius, spacing } from '@/theme';

type ResultCardProps = {
  label: string;
  value: string;
  rows: readonly { label: string; value: string }[];
  note?: string;
};

export function ResultCard({ label, value, rows, note }: ResultCardProps) {
  const t = useTexts();
  return (
    <View style={styles.container} accessibilityLiveRegion="polite">
      <View style={styles.hero}>
        <AppText variant="label" color="white">
          {label}
        </AppText>
        <AppText variant="title" color="gold">
          {value}
        </AppText>
      </View>
      <View>
        {rows.map((row) => (
          <DetailRow key={row.label} label={row.label} value={row.value} strong />
        ))}
      </View>
      {note ? (
        <AppText variant="caption" muted>
          {note}
        </AppText>
      ) : null}
      <AppText variant="caption">{t.approximateCalculation}</AppText>
    </View>
  );
}

const styles = themed(() => StyleSheet.create({
  container: { gap: spacing.sm },
  hero: {
    gap: spacing.xs,
    padding: spacing.lg,
    borderRadius: radius.lg,
    backgroundColor: colors.primaryDeep,
  },
}));
