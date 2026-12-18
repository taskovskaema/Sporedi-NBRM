import { StyleSheet, View } from 'react-native';

import { formatDateTime } from '@/format/format';
import { useTexts } from '@/i18n/language';
import { colors, themed, radius, spacing } from '@/theme';

import { AppIcon } from './AppIcon';
import { AppText } from './AppText';

type DataStatusProps = { updatedAt: number; isOffline: boolean };

export function DataStatus({ updatedAt, isOffline }: DataStatusProps) {
  const t = useTexts();
  if (updatedAt === 0) {
    return null;
  }
  return (
    <View
      accessibilityLiveRegion="polite"
      style={[styles.container, isOffline && styles.offline]}>
      <AppIcon name={isOffline ? 'offline' : 'updated'} size={18} />
      <AppText variant="caption" style={styles.text}>
        {isOffline ? `${t.offline} ` : ''}
        {t.lastUpdated(formatDateTime(updatedAt))}
      </AppText>
    </View>
  );
}

const styles = themed(() => StyleSheet.create({
  container: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  offline: {
    padding: spacing.md,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.gold,
    backgroundColor: colors.bgLight,
  },
  text: { flex: 1 },
}));
