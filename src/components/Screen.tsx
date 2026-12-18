import type { ReactNode } from 'react';
import { KeyboardAvoidingView, ScrollView, StyleSheet, type ScrollViewProps } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, themed, spacing } from '@/theme';

const HEADER_HEIGHT = 56;

type ScreenProps = ScrollViewProps & { children: ReactNode; padTop?: boolean };

export function Screen({ children, padTop, contentContainerStyle, ...rest }: ScreenProps) {
  const insets = useSafeAreaInsets();
  return (
    <KeyboardAvoidingView
      behavior="padding"
      keyboardVerticalOffset={padTop ? 0 : insets.top + HEADER_HEIGHT}
      style={styles.fill}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        {...rest}
        style={styles.fill}
        contentContainerStyle={[
          styles.content,
          {
            paddingTop: (padTop ? insets.top : 0) + spacing.lg,
            paddingBottom: insets.bottom + spacing.xl,
          },
          contentContainerStyle,
        ]}>
        {children}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = themed(() => StyleSheet.create({
  fill: { flex: 1, backgroundColor: colors.surface },
  content: { paddingHorizontal: spacing.lg, gap: spacing.lg },
}));
