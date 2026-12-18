import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { colors, themed, minTouchSize, radius, spacing } from '@/theme';

type SegmentedProps<Key extends string> = {
  items: readonly { key: Key; label: string }[];
  value: Key;
  onChange: (key: Key) => void;
  onDark?: boolean;
};

export function Segmented<Key extends string>({ items, value, onChange, onDark = false }: SegmentedProps<Key>) {
  return (
    <View style={[styles.group, onDark && styles.groupDark]} accessibilityRole="tablist">
      {items.map(({ key, label }) => {
        const selected = key === value;
        return (
          <Pressable
            key={key}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            onPress={() => onChange(key)}
            style={[
              styles.button,
              selected && (onDark ? styles.selectedDark : styles.selected),
            ]}>
            <AppText
              variant="label"
              color={onDark ? (selected ? 'onGold' : 'white') : selected ? 'white' : 'navy'}
              style={styles.label}>
              {label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = themed(() => StyleSheet.create({
  group: {
    flexDirection: 'row',
    gap: spacing.xs,
    padding: spacing.xs,
    borderRadius: radius.md,
    backgroundColor: colors.bgLight,
  },
  groupDark: { backgroundColor: colors.primaryDeep, borderWidth: 1, borderColor: colors.gold },
  button: {
    flex: 1,
    minHeight: minTouchSize - 4,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xs,
    borderRadius: radius.sm,
  },
  selected: { backgroundColor: colors.primary },
  selectedDark: { backgroundColor: colors.gold },
  label: { textAlign: 'center' },
}));
