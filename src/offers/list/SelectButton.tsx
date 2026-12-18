import { Pressable, StyleSheet } from 'react-native';

import { AppIcon, type IconName } from '@/components/AppIcon';
import { AppText } from '@/components/AppText';
import { colors, themed, minTouchSize, radius, spacing } from '@/theme';

type SelectButtonProps = {
  label: string;
  onPress: () => void;
  accessibilityLabel?: string;
  leadingIcon?: IconName;
  trailingIcon?: IconName;
  grow?: boolean;
};

export function SelectButton({
  label,
  onPress,
  accessibilityLabel,
  leadingIcon,
  trailingIcon,
  grow = false,
}: SelectButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ? `${accessibilityLabel}: ${label}` : label}
      onPress={onPress}
      style={({ pressed }) => [styles.button, grow && styles.grow, pressed && styles.pressed]}>
      {leadingIcon ? <AppIcon name={leadingIcon} size={20} color={colors.navy} /> : null}
      <AppText variant="bodyStrong" color="navy" style={grow ? styles.growLabel : styles.label}>
        {label}
      </AppText>
      {trailingIcon ? <AppIcon name={trailingIcon} size={20} color={colors.navy} /> : null}
    </Pressable>
  );
}

const styles = themed(() => StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: minTouchSize + 4,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.navy,
    backgroundColor: colors.surface,
  },
  grow: { flexGrow: 1, flexBasis: 180 },
  growLabel: { flex: 1 },
  label: { flexShrink: 1 },
  pressed: { backgroundColor: colors.bgLight },
}));
