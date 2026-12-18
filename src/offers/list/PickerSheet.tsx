import { Pressable, StyleSheet, View } from 'react-native';

import { AppIcon } from '@/components/AppIcon';
import { AppText } from '@/components/AppText';
import { BottomSheet } from '@/components/BottomSheet';
import { colors, themed, minTouchSize, spacing } from '@/theme';

export type PickerOption<Key> = { key: Key; label: string };

type PickerSheetProps<Key> = {
  visible: boolean;
  title: string;
  options: readonly PickerOption<Key>[];
  selected: Key;
  onSelect: (key: Key) => void;
  onClose: () => void;
};

export function PickerSheet<Key>({
  visible,
  title,
  options,
  selected,
  onSelect,
  onClose,
}: PickerSheetProps<Key>) {
  return (
    <BottomSheet visible={visible} title={title} onClose={onClose}>
      <View accessibilityRole="radiogroup">
        {options.map(({ key, label }) => {
          const isSelected = key === selected;
          return (
            <Pressable
              key={label}
              accessibilityRole="radio"
              accessibilityState={{ checked: isSelected }}
              onPress={() => {
                onSelect(key);
                onClose();
              }}
              style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
              <AppText
                variant={isSelected ? 'bodyStrong' : 'body'}
                color={isSelected ? 'navy' : 'text'}
                style={styles.label}>
                {label}
              </AppText>
              {isSelected ? <AppIcon name="checkmark" size={22} color={colors.navy} /> : null}
            </Pressable>
          );
        })}
      </View>
    </BottomSheet>
  );
}

const styles = themed(() => StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: minTouchSize + 6,
    paddingVertical: spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  pressed: { backgroundColor: colors.bgLight },
  label: { flex: 1 },
}));
