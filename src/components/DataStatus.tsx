import { StyleSheet, View } from 'react-native';

import { formatDateTime } from '@/format/format';
import { colors, radius, spacing } from '@/theme';

import { AppIcon } from './AppIcon';
import { AppText } from './AppText';

type DataStatusProps = { updatedAt: number; isOffline: boolean };

export function DataStatus({ updatedAt, isOffline }: DataStatusProps) {
  if (updatedAt === 0) {
    return null;
  }
  return (
    <View
      accessibilityLiveRegion="polite"
      style={[styles.container, isOffline && styles.offline]}>
      <AppIcon name={isOffline ? 'offline' : 'updated'} size={18} />
      <AppText variant="caption" style={styles.text}>
        {isOffline ? 'Нема врска со серверот. Прикажани се зачуваните податоци. ' : ''}
        Последно ажурирано: {formatDateTime(updatedAt)}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  offline: {
    padding: spacing.md,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.gold,
    backgroundColor: colors.bgLight,
  },
  text: { flex: 1 },
});
