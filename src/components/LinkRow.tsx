import { Pressable, StyleSheet } from 'react-native';

import { colors, themed, minTouchSize, spacing } from '@/theme';

import { AppIcon, type IconName } from './AppIcon';
import { AppText } from './AppText';

type LinkRowProps = { title: string; icon: IconName; onPress: () => void };

export function LinkRow({ title, icon, onPress }: LinkRowProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
      <AppIcon name={icon} />
      <AppText variant="label" style={styles.title}>
        {title}
      </AppText>
      <AppIcon name="chevronRight" size={20} />
    </Pressable>
  );
}

const styles = themed(() => StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: minTouchSize,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.line,
  },
  pressed: { backgroundColor: colors.bgLight },
  title: { flex: 1 },
}));
