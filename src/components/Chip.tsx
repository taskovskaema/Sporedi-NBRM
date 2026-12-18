import { Pressable, StyleSheet } from 'react-native';

import { colors, themed, radius, spacing } from '@/theme';

import { AppText } from './AppText';

type ChipProps = {
  label: string;
  selected: boolean;
  onPress: () => void;
  accessibilityLabel?: string;
};

export function Chip({ label, selected, onPress, accessibilityLabel }: ChipProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ selected }}
      hitSlop={spacing.xs}
      onPress={onPress}
      style={[styles.chip, selected && styles.selected]}>
      <AppText variant="label" color={selected ? 'white' : 'text'}>
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = themed(() => StyleSheet.create({
  chip: {
    maxWidth: '100%',
    minHeight: 40,
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.navy,
    backgroundColor: colors.surface,
  },
  selected: { backgroundColor: colors.primary },
}));
