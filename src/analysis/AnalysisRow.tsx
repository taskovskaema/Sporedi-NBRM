import { StyleSheet, View } from 'react-native';

import { AppIcon } from '@/components/AppIcon';
import { AppText } from '@/components/AppText';
import { NO_INFORMATION } from '@/format/format';
import { colors, spacing } from '@/theme';

import type { AnalysisItem } from './analyzeOffer';
import { Quote } from './Quote';

export function AnalysisRow({ item }: { item: AnalysisItem }) {
  const { title, icon, field, quotes } = item;
  const isEmpty = field === null && quotes.length === 0;

  return (
    <View style={styles.row}>
      <AppIcon name={icon} size={22} />
      <View style={styles.body}>
        <AppText variant="bodyStrong" accessibilityRole="header">
          {title}
        </AppText>
        {isEmpty ? <AppText muted>{NO_INFORMATION}</AppText> : null}
        {field ? (
          <View>
            <AppText>{field.value}</AppText>
            <AppText variant="caption" muted>
              Извор: поле „{field.name}“
            </AppText>
          </View>
        ) : null}
        {quotes.length > 0 ? (
          <View style={styles.quotes}>
            {quotes.map((quote, index) => (
              <Quote key={`${index}-${quote}`} text={quote} />
            ))}
            <AppText variant="caption" muted>
              Извор: цитат од „Додатни информации“
            </AppText>
          </View>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: spacing.md,
    paddingVertical: spacing.lg,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.goldOlive,
  },
  body: { flex: 1, gap: spacing.sm },
  quotes: { gap: spacing.sm },
});
