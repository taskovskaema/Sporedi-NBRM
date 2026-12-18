import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { useTexts } from '@/i18n/language';
import { colors, themed, spacing } from '@/theme';

const COLLAPSED_LENGTH = 220;
const COLLAPSED_LINES = 4;

export function Quote({ text }: { text: string }) {
  const t = useTexts();
  const [expanded, setExpanded] = useState(false);
  const isLong = text.length > COLLAPSED_LENGTH;

  return (
    <View style={styles.quote}>
      <AppText variant="cell" numberOfLines={isLong && !expanded ? COLLAPSED_LINES : undefined}>
        {t.quoted(text)}
      </AppText>
      {isLong ? (
        <AppText
          variant="label"
          color="link"
          accessibilityRole="button"
          onPress={() => setExpanded(!expanded)}
          style={styles.more}>
          {expanded ? t.showLess : t.showFullText}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = themed(() => StyleSheet.create({
  quote: { paddingLeft: spacing.md, borderLeftWidth: 2, borderLeftColor: colors.gold },
  more: { paddingVertical: spacing.sm },
}));
