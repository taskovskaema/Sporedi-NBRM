import { useId, useState } from 'react';
import { Pressable, StyleSheet, TextInput, View, type TextInputProps } from 'react-native';

import { Term } from '@/glossary/Term';
import { colors, themed, minTouchSize, typography, radius, spacing } from '@/theme';

import { AppIcon } from './AppIcon';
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
  onClear?: () => void;
  clearLabel?: string;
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
  onClear,
  clearLabel,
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
        {onClear && value !== '' ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={clearLabel ?? label}
            hitSlop={spacing.sm}
            onPress={onClear}
            style={styles.clear}>
            <AppIcon name="close" size={18} color={colors.navy} />
          </Pressable>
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

const styles = themed(() => StyleSheet.create({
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
    backgroundColor: colors.surface,
  },
  active: { borderColor: colors.gold, borderWidth: 2 },
  clear: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 16,
    backgroundColor: colors.bgLight,
  },
  input: {
    ...typography.bodyStrong,
    lineHeight: undefined,
    flex: 1,
    paddingVertical: spacing.sm,
    color: colors.text,
  },
}));
