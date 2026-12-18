import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { AppIcon } from '@/components/AppIcon';
import { AppText } from '@/components/AppText';
import { colors, fonts, themed, minTouchSize, radius, spacing } from '@/theme';

import { CurrencyFlag } from './CurrencyFlag';

type CurrencyInputProps = {
  code: string;
  value: string;
  onChange: (value: string) => void;
  onChooseCurrency: () => void;
  currencyLabel: string;
  amountLabel: string;
  note: string;
};

export function CurrencyInput(props: CurrencyInputProps) {
  const { code, value, onChange, onChooseCurrency, currencyLabel, amountLabel, note } = props;
  const [focused, setFocused] = useState(false);
  return (
    <View style={styles.container}>
      <View style={[styles.pill, focused && styles.focused]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={currencyLabel}
          onPress={onChooseCurrency}
          style={({ pressed }) => [styles.currency, pressed && styles.pressed]}>
          <CurrencyFlag code={code} />
          <AppText variant="bodyStrong" color="navy">
            {code}
          </AppText>
          <AppIcon name="chevronDown" size={18} />
        </Pressable>
        <TextInput
          value={value}
          onChangeText={onChange}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          inputMode="decimal"
          autoComplete="off"
          accessibilityLabel={amountLabel}
          style={styles.amount}
        />
      </View>
      <AppText variant="caption" muted style={styles.note}>
        {note}
      </AppText>
    </View>
  );
}

const styles = themed(() => StyleSheet.create({
  container: { gap: spacing.xs },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 60,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.navy,
    backgroundColor: colors.surface,
    overflow: 'hidden',
  },
  focused: { borderColor: colors.gold, borderWidth: 2 },
  currency: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    alignSelf: 'stretch',
    minHeight: minTouchSize,
    paddingLeft: spacing.md,
    paddingRight: spacing.sm,
    borderRightWidth: 1,
    borderRightColor: colors.border,
    backgroundColor: colors.bgLight,
  },
  pressed: { opacity: 0.7 },
  amount: {
    flex: 1,
    minWidth: 0,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    textAlign: 'right',
    fontFamily: fonts.semiBold,
    fontSize: 20,
    color: colors.text,
  },
  note: { paddingHorizontal: spacing.lg },
}));
