import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { useTexts } from '@/i18n/language';
import { colors, fonts, radius, spacing, themed } from '@/theme';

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

const BUTTON = 56;

export function StepperField({ label, value, onChange, onStep, isValid, errorMessage, suffix, hint, integer }: StepperFieldProps) {
  const t = useTexts();
  const showError = value.trim() !== '' && !isValid;
  const unit = hint || (suffix === 'МКД' ? t.denarsWord : suffix);
  return (
    <View style={[styles.card, showError && styles.cardError]}>
      <AppText variant="bodyStrong" color="navyDeep" style={styles.center}>
        {label}
      </AppText>
      <View style={styles.row}>
        <StepButton symbol="−" label={t.decrease(label)} onPress={() => onStep(-1)} />
        <View style={styles.middle}>
          <TextInput
            accessibilityLabel={label}
            value={value}
            onChangeText={onChange}
            inputMode={integer ? 'numeric' : 'decimal'}
            placeholder="0"
            placeholderTextColor={colors.muted}
            style={styles.input}
          />
          {unit ? (
            <AppText muted style={styles.center}>
              {unit}
            </AppText>
          ) : null}
        </View>
        <StepButton symbol="+" label={t.increase(label)} onPress={() => onStep(1)} />
      </View>
      {showError ? (
        <AppText variant="caption" style={[styles.center, styles.error]} accessibilityLiveRegion="polite">
          {errorMessage}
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
      <AppText style={styles.symbol}>{symbol}</AppText>
    </Pressable>
  );
}

const styles = themed(() =>
  StyleSheet.create({
    card: {
      gap: spacing.sm,
      padding: spacing.lg,
      borderRadius: radius.lg,
      borderWidth: 1,
      borderColor: colors.line,
      backgroundColor: colors.surface,
    },
    cardError: { borderColor: '#B3261E' },
    center: { textAlign: 'center' },
    row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
    middle: { flex: 1, alignItems: 'center' },
    input: {
      alignSelf: 'stretch',
      paddingVertical: 2,
      textAlign: 'center',
      fontFamily: fonts.bold,
      fontSize: 32,
      color: colors.navyDeep,
    },
    button: {
      width: BUTTON,
      height: BUTTON,
      borderRadius: BUTTON / 2,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.primaryDeep,
    },
    symbol: { fontFamily: fonts.medium, fontSize: 30, lineHeight: 34, color: colors.white },
    pressed: { opacity: 0.7 },
    error: { color: '#B3261E' },
  }),
);
