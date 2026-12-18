import { StyleSheet, View } from 'react-native';

import { AppIcon } from '@/components/AppIcon';
import { AppText } from '@/components/AppText';
import { Term } from '@/glossary/Term';
import { useTexts } from '@/i18n/language';
import { colors, themed, spacing } from '@/theme';

import type { AnalysisItem } from './analyzeOffer';
import { Quote } from './Quote';

export function AnalysisRow({ item }: { item: AnalysisItem }) {
  const t = useTexts();
  const { title, icon, field, quotes } = item;
  const isEmpty = field === null && quotes.length === 0;

  return (
    <View style={styles.row}>
      <AppIcon name={icon} size={22} />
      <View style={styles.body}>
        <Term variant="bodyStrong">{title}</Term>
        {isEmpty ? <AppText muted>{t.noInformation}</AppText> : null}
        {field ? (
          <View>
            <AppText>{field.value}</AppText>
            <AppText variant="caption" muted>
              {t.sourceField(field.name)}
            </AppText>
          </View>
        ) : null}
        {quotes.length > 0 ? (
          <View style={styles.quotes}>
            {quotes.map((quote, index) => (
              <Quote key={`${index}-${quote}`} text={quote} />
            ))}
            <AppText variant="caption" muted>
              {t.sourceQuote}
            </AppText>
          </View>
        ) : null}
      </View>
    </View>
  );
}

const styles = themed(() => StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: spacing.md,
    paddingVertical: spacing.lg,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.goldOlive,
  },
  body: { flex: 1, gap: spacing.sm },
  quotes: { gap: spacing.sm },
}));
