import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppIcon } from '@/components/AppIcon';
import { AppText } from '@/components/AppText';
import { useTexts } from '@/i18n/language';
import { TermInfo } from '@/offers/details/TermInfo';
import { colors, themed, minTouchSize, radius, spacing, useLargeText } from '@/theme';

type EntryCardProps = { title: string; hint: string; onPress?: () => void };

export function EntryCard({ title, hint, onPress }: EntryCardProps) {
  const content = (
    <>
      <View style={styles.tile}>
        <AppIcon name="calculator" size={24} />
      </View>
      <View style={styles.entryText}>
        <AppText variant="bodyStrong" color="navy">
          {title}
        </AppText>
        <AppText variant="caption" muted>
          {hint}
        </AppText>
      </View>
    </>
  );
  if (!onPress) {
    return <View style={[styles.card, styles.entry]}>{content}</View>;
  }
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityHint={hint}
      onPress={onPress}
      style={({ pressed }) => [styles.card, styles.entry, pressed && styles.pressed]}>
      {content}
      <AppIcon name="chevronRight" size={22} />
    </Pressable>
  );
}

type Column = { label: string; value: string };

type AppliedCardProps = {
  label: string;
  value: string;
  columns: readonly [Column, Column];
  onInfo: () => void;
  onEdit: () => void;
  onClear: () => void;
  children?: ReactNode;
};

export function AppliedCard({ label, value, columns, onInfo, onEdit, onClear, children }: AppliedCardProps) {
  const t = useTexts();
  const largeText = useLargeText();
  return (
    <View style={styles.card} accessibilityLiveRegion="polite">
      <TermInfo label={label} onInfo={onInfo} />
      <AppText variant="display" color="navy" style={styles.value}>
        {value}
      </AppText>
      <View style={[styles.columns, largeText && styles.stacked]}>
        {columns.map((column, index) => (
          <View key={column.label} style={[styles.column, index === 1 && !largeText && styles.divided]}>
            <AppText variant="caption" muted>
              {column.label}
            </AppText>
            <AppText variant="bodyStrong">{column.value}</AppText>
          </View>
        ))}
      </View>
      {children}
      <View style={styles.actions}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t.changeCalculation}
          onPress={onEdit}
          style={({ pressed }) => [styles.action, styles.edit, pressed && styles.pressed]}>
          <AppIcon name="edit" size={18} />
          <AppText variant="label" color="navy" style={styles.actionText}>
            {t.changeCalculation}
          </AppText>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t.clearCalculation}
          onPress={onClear}
          style={({ pressed }) => [styles.action, pressed && styles.pressed]}>
          <AppText variant="label" muted>
            {t.clear}
          </AppText>
        </Pressable>
      </View>
    </View>
  );
}

const styles = themed(() => StyleSheet.create({
  card: {
    gap: spacing.sm,
    padding: spacing.lg,
    borderRadius: radius.lg,
    backgroundColor: colors.bgLight,
  },
  entry: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  entryText: { flex: 1, gap: spacing.xs },
  tile: {
    width: minTouchSize,
    height: minTouchSize,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
    backgroundColor: colors.surface,
  },
  value: { flexShrink: 1 },
  columns: { flexDirection: 'row', gap: spacing.lg },
  stacked: { flexDirection: 'column', gap: spacing.sm },
  column: { flex: 1, gap: spacing.xs },
  divided: {
    paddingLeft: spacing.lg,
    borderLeftWidth: StyleSheet.hairlineWidth,
    borderLeftColor: colors.goldOlive,
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.xs,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.goldOlive,
  },
  action: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, minHeight: minTouchSize },
  edit: { flexShrink: 1 },
  actionText: { flexShrink: 1 },
  pressed: { opacity: 0.6 },
}));
