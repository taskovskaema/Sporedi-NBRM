import { useState } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppIcon } from '@/components/AppIcon';
import { AppText } from '@/components/AppText';
import { HERO_TOP_COLOR } from '@/home/heroLayout';
import { useTexts } from '@/i18n/language';
import { colors, fonts, minTouchSize, radius, spacing, themed } from '@/theme';

import { tutorialSteps } from './tutorialSteps';

const FALLBACK = { id: 'welcome', icon: 'guide' } as const;

type TutorialModalProps = { visible: boolean; onClose: () => void };

export function TutorialModal({ visible, onClose }: TutorialModalProps) {
  const t = useTexts();
  const insets = useSafeAreaInsets();
  const [index, setIndex] = useState(0);

  const step = tutorialSteps[index] ?? FALLBACK;
  const isFirst = index === 0;
  const isLast = index === tutorialSteps.length - 1;
  const text = t.tutorialSteps[step.id];

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <View
        style={[
          styles.backdrop,
          { paddingTop: insets.top + spacing.lg, paddingBottom: insets.bottom + spacing.lg },
        ]}>
        <View style={styles.card} accessibilityViewIsModal>
          <View style={styles.top}>
            <AppText variant="caption" style={styles.progressText}>
              {t.tutorialProgress(index + 1, tutorialSteps.length)}
            </AppText>
            {isLast ? null : (
              <Pressable accessibilityRole="button" onPress={onClose} style={styles.skip}>
                <AppText variant="label" style={styles.skipText}>
                  {t.tutorialSkip}
                </AppText>
              </Pressable>
            )}
          </View>
          <View style={styles.bar} importantForAccessibility="no-hide-descendants">
            <View style={[styles.barFill, { flex: index + 1 }]} />
            <View style={{ flex: tutorialSteps.length - index - 1 }} />
          </View>

          <View style={styles.body} accessibilityLiveRegion="polite">
            <View style={styles.iconCircle}>
              <AppIcon name={step.icon} size={40} color={colors.onGold} />
            </View>
            <AppText accessibilityRole="header" style={styles.title}>
              {text.title}
            </AppText>
            <AppText style={styles.text}>{text.body}</AppText>
          </View>

          <View style={styles.actions}>
            {isFirst ? (
              <View style={styles.action} />
            ) : (
              <Pressable
                accessibilityRole="button"
                onPress={() => setIndex(index - 1)}
                style={({ pressed }) => [styles.action, styles.secondary, pressed && styles.pressed]}>
                <AppText variant="bodyStrong" color="white">
                  {t.tutorialBack}
                </AppText>
              </Pressable>
            )}
            <Pressable
              accessibilityRole="button"
              onPress={() => (isLast ? onClose() : setIndex(index + 1))}
              style={({ pressed }) => [styles.action, styles.primary, pressed && styles.pressed]}>
              <AppText variant="bodyStrong" color="onGold">
                {isFirst ? t.tutorialStart : isLast ? t.tutorialFinish : t.tutorialNext}
              </AppText>
            </Pressable>
          </View>
          {isLast ? (
            <Pressable accessibilityRole="button" onPress={() => setIndex(0)} style={styles.restart}>
              <AppIcon name="restart" size={18} color={colors.white} />
              <AppText variant="label" color="white">
                {t.tutorialRestart}
              </AppText>
            </Pressable>
          ) : null}
        </View>
      </View>
    </Modal>
  );
}

const styles = themed(() =>
  StyleSheet.create({
    backdrop: {
      flex: 1,
      justifyContent: 'center',
      paddingHorizontal: spacing.lg,
      backgroundColor: 'rgba(0, 10, 30, 0.6)',
    },
    card: {
      width: '100%',
      maxWidth: 440,
      alignSelf: 'center',
      gap: spacing.md,
      padding: spacing.xl,
      borderRadius: 24,
      borderWidth: 1.5,
      borderColor: colors.gold,
      backgroundColor: HERO_TOP_COLOR,
    },
    top: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      minHeight: minTouchSize,
    },
    progressText: { color: '#DCE5F0' },
    skip: { minHeight: minTouchSize, justifyContent: 'center', paddingHorizontal: spacing.sm },
    skipText: { color: '#DCE5F0', textDecorationLine: 'underline' },
    bar: { flexDirection: 'row', height: 4, borderRadius: 2, overflow: 'hidden', backgroundColor: '#3E5A82' },
    barFill: { backgroundColor: colors.gold },
    body: { alignItems: 'center', gap: spacing.md, paddingVertical: spacing.lg },
    iconCircle: {
      width: 80,
      height: 80,
      borderRadius: 40,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.gold,
    },
    title: { fontFamily: fonts.bold, fontSize: 22, lineHeight: 29, color: colors.white, textAlign: 'center' },
    text: { fontSize: 16, lineHeight: 24, color: '#E4EAF3', textAlign: 'center' },
    actions: { flexDirection: 'row', gap: spacing.md },
    action: {
      flex: 1,
      minHeight: 52,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: radius.md,
    },
    primary: { backgroundColor: colors.gold },
    secondary: { borderWidth: 1.5, borderColor: '#DCE5F0' },
    pressed: { opacity: 0.75 },
    restart: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: spacing.sm,
      minHeight: minTouchSize,
    },
  }),
);
