import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { useTexts } from '@/i18n/language';
import { colors, themed, minTouchSize, radius, spacing } from '@/theme';

type CurrencySwitchProps = {
  options: readonly string[];
  value: string;
  onChange: (currency: string) => void;
};

export function CurrencySwitch({ options, value, onChange }: CurrencySwitchProps) {
  const t = useTexts();
  return (
    <View style={styles.row}>
      <AppText variant="label">{t.currency}</AppText>
      <View style={styles.switch} accessibilityRole="radiogroup">
        {options.map((code) => {
          const selected = code === value;
          return (
            <Pressable
              key={code}
              accessibilityRole="radio"
              accessibilityState={{ checked: selected }}
              accessibilityLabel={t.showInCurrency(code)}
              onPress={() => onChange(code)}
              style={[styles.option, selected && styles.selected]}>
              <AppText variant="label" color={selected ? 'white' : 'navy'}>
                {code}
              </AppText>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = themed(() => StyleSheet.create({
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  switch: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    borderWidth: 1,
    borderColor: colors.navy,
    borderRadius: radius.md,
    overflow: 'hidden',
  },
  option: {
    minHeight: minTouchSize,
    minWidth: 64,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
  },
  selected: { backgroundColor: colors.primary },
}));
