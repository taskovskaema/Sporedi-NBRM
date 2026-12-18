import { StyleSheet, View } from 'react-native';

import { useTexts } from '@/i18n/language';
import { colors, themed, radius, spacing } from '@/theme';

import { Button } from './Button';
import { MessageView } from './MessageView';

const skeletonKeys = ['first', 'second', 'third', 'fourth'];

export function LoadingSkeleton() {
  const t = useTexts();
  return (
    <View accessible accessibilityLabel={t.loading} style={styles.list}>
      {skeletonKeys.map((key) => (
        <View key={key} style={styles.card}>
          <View style={[styles.bar, styles.short]} />
          <View style={[styles.bar, styles.tall]} />
          <View style={styles.bar} />
        </View>
      ))}
    </View>
  );
}

export function LoadError({ onRetry }: { onRetry: () => void }) {
  const t = useTexts();
  return (
    <View>
      <MessageView
        icon="offline"
        title={t.loadFailed}
        message={t.loadFailedHelp}
      />
      <Button title={t.retry} icon="updated" onPress={onRetry} />
    </View>
  );
}

const styles = themed(() => StyleSheet.create({
  list: { gap: spacing.md },
  card: {
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.md,
    backgroundColor: colors.bgLight,
  },
  bar: { height: 14, borderRadius: radius.sm, backgroundColor: colors.surface },
  short: { width: '40%' },
  tall: { height: 32, width: '30%' },
}));
