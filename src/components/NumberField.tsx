import { useId, useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { Term } from '@/glossary/Term';
import { colors, minTouchSize, radius, spacing, typography } from '@/theme';

import { AppText } from './AppText';

type NumberFieldProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  isValid: boolean;
  errorMessage: string;
  suffix?: string;
  integer?: boolean;
};

export function NumberField(props: NumberFieldProps) {
  const { label, value, onChange, isValid, errorMessage, suffix, integer = false } = props;
  const labelId = useId();
  const [focused, setFocused] = useState(false);
  const showError = value.trim() !== '' && !isValid;

  return (
    <View style={styles.field}>
      <Term variant="label" nativeID={labelId}>
        {label}
      </Term>
      <View style={[styles.inputRow, (focused || showError) && styles.active]}>
        <TextInput
          value={value}
          onChangeText={onChange}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          inputMode={integer ? 'numeric' : 'decimal'}
          accessibilityLabel={label}
          accessibilityLabelledBy={labelId}
          style={styles.input}
        />
        {suffix ? (
          <AppText variant="label" muted>
            {suffix}
          </AppText>
        ) : null}
      </View>
      {showError ? (
        <AppText variant="caption" accessibilityLiveRegion="polite">
          {errorMessage}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  field: { gap: spacing.xs },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: minTouchSize,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.navy,
    backgroundColor: colors.white,
  },
  active: { borderColor: colors.gold, borderWidth: 2 },
  input: {
    ...typography.bodyStrong,
    lineHeight: undefined,
    flex: 1,
    paddingVertical: spacing.sm,
    color: colors.text,
  },
});
