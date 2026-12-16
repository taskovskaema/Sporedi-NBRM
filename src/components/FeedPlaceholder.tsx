import { StyleSheet, View } from 'react-native';

import { colors, radius, spacing } from '@/theme';

import { Button } from './Button';
import { MessageView } from './MessageView';

const skeletonKeys = ['first', 'second', 'third', 'fourth'];

export function LoadingSkeleton() {
  return (
    <View accessible accessibilityLabel="Се вчитуваат податоците" style={styles.list}>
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
  return (
    <View>
      <MessageView
        icon="offline"
        title="Податоците не можат да се вчитаат"
        message="Проверете ја интернет-врската и обидете се повторно."
      />
      <Button title="Обиди се повторно" icon="updated" onPress={onRetry} />
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: spacing.md },
  card: {
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.md,
    backgroundColor: colors.bgLight,
  },
  bar: { height: 14, borderRadius: radius.sm, backgroundColor: colors.white },
  short: { width: '40%' },
  tall: { height: 32, width: '30%' },
});
