import { Pressable, StyleSheet } from 'react-native';

import { colors, themed, minTouchSize, radius, spacing } from '@/theme';

import { AppIcon, type IconName } from './AppIcon';
import { AppText } from './AppText';

type ButtonProps = {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary';
  icon?: IconName;
  disabled?: boolean;
  accessibilityLabel?: string;
};

export function Button({
  title,
  onPress,
  variant = 'primary',
  icon,
  disabled = false,
  accessibilityLabel,
}: ButtonProps) {
  const isPrimary = variant === 'primary';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? title}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        isPrimary ? styles.primary : styles.secondary,
        (pressed || disabled) && styles.dimmed,
      ]}>
      {icon ? (
        <AppIcon name={icon} size={20} color={isPrimary ? colors.white : colors.navy} />
      ) : null}
      {title ? (
        <AppText variant="label" color={isPrimary ? 'white' : 'navy'} style={styles.title}>
          {title}
        </AppText>
      ) : null}
    </Pressable>
  );
}

const styles = themed(() => StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    minHeight: minTouchSize,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.navy,
  },
  primary: { backgroundColor: colors.primary, borderColor: colors.primary },
  secondary: { backgroundColor: colors.surface },
  dimmed: { opacity: 0.6 },
  title: { flexShrink: 1, textAlign: 'center' },
}));
