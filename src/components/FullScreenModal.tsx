import type { ReactNode } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { GlossaryContext } from '@/glossary/glossaryContext';
import { useTexts } from '@/i18n/language';
import { colors, themed, minTouchSize, spacing } from '@/theme';

import { AppIcon } from './AppIcon';
import { AppText } from './AppText';

type FullScreenModalProps = {
  visible: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
};

export function FullScreenModal({ visible, title, onClose, children }: FullScreenModalProps) {
  const t = useTexts();
  const insets = useSafeAreaInsets();
  return (
    <Modal
      visible={visible}
      animationType="slide"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={onClose}>
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <View style={styles.header}>
          <AppText variant="heading" accessibilityRole="header" style={styles.title}>
            {title}
          </AppText>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t.closeWindow}
            onPress={onClose}
            style={styles.close}>
            <AppIcon name="close" />
          </Pressable>
        </View>
        <GlossaryContext value={null}>{children}</GlossaryContext>
      </View>
    </Modal>
  );
}

const styles = themed(() => StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.surface },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: spacing.lg,
    paddingRight: spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.gold,
  },
  title: { flex: 1 },
  close: {
    width: minTouchSize,
    height: minTouchSize,
    alignItems: 'center',
    justifyContent: 'center',
  },
}));
