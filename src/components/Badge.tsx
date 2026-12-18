import { StyleSheet, View } from 'react-native';

import { colors, themed, radius, spacing } from '@/theme';

import { AppText } from './AppText';

export function Badge({ label }: { label: string }) {
  return (
    <View style={styles.badge}>
      <AppText variant="caption">{label}</AppText>
    </View>
  );
}

const styles = themed(() => StyleSheet.create({
  badge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.gold,
    backgroundColor: colors.surface,
  },
}));
