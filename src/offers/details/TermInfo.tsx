import { use } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppIcon } from '@/components/AppIcon';
import { AppText } from '@/components/AppText';
import { breakAfterHyphens } from '@/format/format';
import { GlossaryContext } from '@/glossary/glossaryContext';
import { findTerm } from '@/glossary/terms';
import { useTexts } from '@/i18n/language';
import { colors, minTouchSize, spacing } from '@/theme';

type TermInfoProps = { label: string; onInfo?: () => void };

export function TermInfo({ label, onInfo }: TermInfoProps) {
  const t = useTexts();
  const openEntry = use(GlossaryContext);
  const entry = findTerm(label);
  const open = onInfo ?? (entry && openEntry ? () => openEntry(entry) : undefined);
  const text = (
    <AppText variant="label" muted style={styles.label}>
      {breakAfterHyphens(label)}
    </AppText>
  );
  if (!open) {
    return <View style={styles.row}>{text}</View>;
  }
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={t.explainTermHint}
      onPress={open}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
      {text}
      <AppIcon name="info" size={18} color={colors.navy} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, minHeight: minTouchSize },
  label: { flexShrink: 1 },
  pressed: { opacity: 0.6 },
});
