import { useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppIcon } from '@/components/AppIcon';
import { AppText } from '@/components/AppText';
import { colors, themed, minTouchSize, spacing } from '@/theme';

type CollapsibleProps = { title: string; children: ReactNode };

export function Collapsible({ title, children }: CollapsibleProps) {
  const [open, setOpen] = useState(false);
  return (
    <View style={styles.container}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        accessibilityLabel={title}
        onPress={() => setOpen((current) => !current)}
        style={({ pressed }) => [styles.header, pressed && styles.pressed]}>
        <AppText variant="bodyStrong" style={styles.title}>
          {title}
        </AppText>
        <AppIcon name={open ? 'chevronUp' : 'chevronDown'} size={22} />
      </Pressable>
      {open ? <View style={styles.body}>{children}</View> : null}
    </View>
  );
}

const styles = themed(() => StyleSheet.create({
  container: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.goldOlive },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: minTouchSize + spacing.sm,
  },
  title: { flex: 1 },
  body: { gap: spacing.md, paddingBottom: spacing.lg },
  pressed: { opacity: 0.6 },
}));
