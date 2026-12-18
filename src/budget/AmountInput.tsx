import { StyleSheet, TextInput, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { colors, fonts, themed } from '@/theme';

type AmountInputProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  isValid: boolean;
  unit: string;
};

export function AmountInput({ label, value, onChange, isValid, unit }: AmountInputProps) {
  return (
    <View style={styles.row}>
      <TextInput
        accessibilityLabel={label}
        value={value}
        onChangeText={onChange}
        inputMode="decimal"
        placeholder="0"
        placeholderTextColor={colors.muted}
        style={[styles.input, !isValid && value.trim() !== '' && styles.invalid]}
      />
      <AppText variant="caption" muted>
        {unit}
      </AppText>
    </View>
  );
}

const styles = themed(() =>
  StyleSheet.create({
    row: { flexDirection: 'row', alignItems: 'baseline', gap: 6 },
    input: {
      minWidth: 96,
      maxWidth: 150,
      paddingVertical: 6,
      paddingHorizontal: 4,
      borderBottomWidth: 1,
      borderBottomColor: colors.line,
      textAlign: 'right',
      fontFamily: fonts.bold,
      fontSize: 22,
      color: colors.navyDeep,
    },
    invalid: { borderBottomColor: '#B3261E' },
  }),
);
