import { StyleSheet, View } from 'react-native';

import { colors, themed, radius, spacing } from '@/theme';

import { AppIcon, type IconName } from './AppIcon';
import { AppText } from './AppText';

type MessageViewProps = { icon: IconName; title: string; message?: string };

export function MessageView({ icon, title, message }: MessageViewProps) {
  return (
    <View style={styles.container}>
      <View style={styles.icon}>
        <AppIcon name={icon} size={32} />
      </View>
      <AppText variant="heading" style={styles.centered}>
        {title}
      </AppText>
      {message ? (
        <AppText muted style={styles.centered}>
          {message}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = themed(() => StyleSheet.create({
  container: { alignItems: 'center', gap: spacing.md, padding: spacing.xl },
  icon: { padding: spacing.lg, borderRadius: radius.lg, backgroundColor: colors.bgLight },
  centered: { textAlign: 'center' },
}));
