import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppIcon } from '@/components/AppIcon';
import { AppText } from '@/components/AppText';
import { BottomSheet } from '@/components/BottomSheet';
import { Chip } from '@/components/Chip';
import { useTexts } from '@/i18n/language';
import { colors, minTouchSize, spacing, themed } from '@/theme';

import { appearanceModes, changeAppearance, useAppearanceMode } from './appearance';

export function AppearanceRow() {
  const t = useTexts();
  const mode = useAppearanceMode();
  const [visible, setVisible] = useState(false);

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${t.appearance}: ${t.appearanceModes[mode]}`}
        onPress={() => setVisible(true)}
        style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
        <AppIcon name="appearance" />
        <View style={styles.body}>
          <AppText variant="label">{t.appearance}</AppText>
          <AppText variant="caption" muted>
            {t.appearanceModes[mode]}
          </AppText>
        </View>
        <AppIcon name="chevronRight" size={20} />
      </Pressable>
      <BottomSheet visible={visible} title={t.appearance} onClose={() => setVisible(false)}>
        {appearanceModes.map((option) => (
          <Chip
            key={option}
            label={t.appearanceModes[option]}
            selected={option === mode}
            onPress={() => {
              setVisible(false);
              changeAppearance(option);
            }}
          />
        ))}
      </BottomSheet>
    </>
  );
}

const styles = themed(() =>
  StyleSheet.create({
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
    body: { flex: 1, gap: 2 },
  }),
);
