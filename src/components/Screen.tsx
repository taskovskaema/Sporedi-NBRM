import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, type ScrollViewProps } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, spacing } from '@/theme';

type ScreenProps = ScrollViewProps & { children: ReactNode; padTop?: boolean };

export function Screen({ children, padTop, contentContainerStyle, ...rest }: ScreenProps) {
  const insets = useSafeAreaInsets();
  return (
    <ScrollView
      keyboardShouldPersistTaps="handled"
      {...rest}
      style={styles.scroll}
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
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: colors.white },
  content: { paddingHorizontal: spacing.lg, gap: spacing.lg },
});
