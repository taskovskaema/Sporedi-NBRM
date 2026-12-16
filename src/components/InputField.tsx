import { useId, useState } from 'react';
import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native';

import { Term } from '@/glossary/Term';
import { colors, minTouchSize, radius, spacing, typography } from '@/theme';

import { AppText } from './AppText';

type InputFieldProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  errorMessage?: string | null;
  suffix?: string;
  inputMode?: TextInputProps['inputMode'];
  maxLength?: number;
  accessibilityLabel?: string;
};

export function InputField({
  label,
  value,
  onChange,
  errorMessage = null,
  suffix,
  inputMode = 'text',
  maxLength,
  accessibilityLabel,
}: InputFieldProps) {
  const labelId = useId();
  const [focused, setFocused] = useState(false);

  return (
    <View style={styles.field}>
      <Term variant="label" nativeID={labelId}>
        {label}
      </Term>
      <View style={[styles.inputRow, (focused || errorMessage) && styles.active]}>
        <TextInput
          value={value}
          onChangeText={onChange}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          inputMode={inputMode}
          maxLength={maxLength}
          autoComplete="off"
          accessibilityLabel={accessibilityLabel ?? label}
          accessibilityLabelledBy={accessibilityLabel ? undefined : labelId}
          style={styles.input}
        />
        {suffix ? (
          <AppText variant="label" muted>
            {suffix}
          </AppText>
        ) : null}
      </View>
      {errorMessage ? (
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
