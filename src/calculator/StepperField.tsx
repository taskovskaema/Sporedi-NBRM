import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { NumberField } from '@/components/NumberField';
import { useTexts } from '@/i18n/language';
import { colors, themed, minTouchSize, radius, spacing } from '@/theme';

type StepperFieldProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  onStep: (direction: 1 | -1) => void;
  isValid: boolean;
  errorMessage: string;
  suffix?: string;
  hint?: string;
  integer?: boolean;
};

export function StepperField({ label, onStep, hint, ...field }: StepperFieldProps) {
  const t = useTexts();
  return (
    <View style={styles.container}>
      <View style={styles.row}>
        <StepButton symbol="−" label={t.decrease(label)} onPress={() => onStep(-1)} />
        <View style={styles.field}>
          <NumberField label={label} {...field} />
        </View>
        <StepButton symbol="+" label={t.increase(label)} onPress={() => onStep(1)} />
      </View>
      {hint ? (
        <AppText variant="caption" muted style={styles.hint}>
          {hint}
        </AppText>
      ) : null}
    </View>
  );
}

function StepButton({ symbol, label, onPress }: { symbol: string; label: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}>
      <AppText variant="title" color="navy">
        {symbol}
      </AppText>
    </Pressable>
  );
}

const styles = themed(() => StyleSheet.create({
  container: { gap: spacing.xs },
  row: { flexDirection: 'row', alignItems: 'flex-end', gap: spacing.sm },
  field: { flex: 1 },
  button: {
    width: minTouchSize,
    height: minTouchSize,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.navy,
    backgroundColor: colors.surface,
  },
  pressed: { backgroundColor: colors.bgLight },
  hint: { textAlign: 'center' },
}));
