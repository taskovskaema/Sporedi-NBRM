import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppIcon } from '@/components/AppIcon';
import { AppText } from '@/components/AppText';
import { LinkRow } from '@/components/LinkRow';
import { Screen } from '@/components/Screen';
import { useTexts } from '@/i18n/language';
import { LanguageSelector } from '@/i18n/LanguageSelector';
import { educationTool, toolList } from '@/navigation/tools';
import { colors, minTouchSize, radius, spacing, useLargeText } from '@/theme';

export default function HomeScreen() {
  const t = useTexts();
  const router = useRouter();
  const largeText = useLargeText();

  return (
    <Screen padTop>
      <View style={styles.header}>
        <AppText variant="heading" color="navy">
          {t.bankHeader}
        </AppText>
        <LanguageSelector />
      </View>

      <AppText variant="title" accessibilityRole="header">
        {t.overview}
      </AppText>

      <View style={styles.row}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t.loans}
          onPress={() => router.navigate('/loans')}
          style={({ pressed }) => [styles.overviewCard, styles.loanCard, pressed && styles.pressed]}>
          <View style={styles.cardHeader}>
            <AppText variant="label" style={styles.cardTitle}>
              {t.loans}
            </AppText>
            <AppIcon name="openArrow" size={18} />
          </View>
          <View style={styles.illustration}>
            <AppIcon name="chart" size={72} />
          </View>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t.deposits}
          onPress={() => router.navigate('/deposits')}
          style={({ pressed }) => [styles.overviewCard, styles.depositCard, pressed && styles.pressed]}>
          <View style={styles.cardHeader}>
            <AppText variant="label" style={styles.cardTitle}>
              {t.deposits}
            </AppText>
            <AppIcon name="openArrow" size={18} />
          </View>
          <View style={styles.illustration}>
            <AppIcon name="coins" size={72} color={colors.goldOlive} />
          </View>
        </Pressable>
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t.compareBanks}
        onPress={() => router.navigate('/compare')}
        style={({ pressed }) => [styles.featuredCard, pressed && styles.pressed]}>
        <View style={styles.cardHeader}>
          <AppText variant="bodyStrong" color="white" style={styles.cardTitle}>
            {t.compareBanks}
          </AppText>
          <AppIcon name="openArrow" size={20} color={colors.white} />
        </View>
        <View style={styles.versus}>
          <AppIcon name="bank" size={60} color={colors.bgLight} />
          <AppText variant="bodyStrong" color="gold">
            {t.versus}
          </AppText>
          <AppIcon name="bank" size={60} color={colors.bgLight} />
        </View>
      </Pressable>

      <AppText variant="heading" accessibilityRole="header">
        {t.tools}
      </AppText>

      <View style={styles.toolGrid}>
        {toolList(t).map((tool) => (
          <Pressable
            key={tool.title}
            accessibilityRole="button"
            accessibilityLabel={tool.title}
            onPress={() => router.push(tool.href)}
            style={({ pressed }) => [
              styles.toolCard,
              largeText && styles.wideToolCard,
              pressed && styles.pressed,
            ]}>
            <View style={styles.toolIcon}>
              <AppIcon name={tool.icon} />
            </View>
            <View style={styles.toolFooter}>
              <AppText variant="label" style={styles.cardTitle}>
                {tool.title}
              </AppText>
              <AppIcon name="chevronRight" size={18} />
            </View>
          </Pressable>
        ))}
      </View>

      <LinkRow
        title={t.education}
        icon={educationTool.icon}
        onPress={() => router.push(educationTool.href)}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    minHeight: minTouchSize,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.gold,
  },
  row: { flexDirection: 'row', gap: spacing.md },
  overviewCard: {
    flex: 1,
    borderRadius: radius.md,
    padding: spacing.md,
    gap: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  loanCard: { backgroundColor: colors.bgLight },
  depositCard: { backgroundColor: colors.white, borderColor: colors.goldOlive },
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  cardTitle: { flex: 1 },
  illustration: { alignItems: 'center', paddingVertical: spacing.sm },
  featuredCard: {
    backgroundColor: colors.navyDeep,
    borderRadius: radius.md,
    padding: spacing.lg,
    gap: spacing.md,
  },
  versus: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xl,
    paddingBottom: spacing.sm,
  },
  toolGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  toolCard: {
    flexGrow: 1,
    flexBasis: '45%',
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: spacing.md,
    justifyContent: 'space-between',
  },
  wideToolCard: { flexBasis: '100%' },
  toolIcon: {
    alignSelf: 'flex-start',
    padding: spacing.sm,
    borderRadius: radius.sm,
    backgroundColor: colors.bgLight,
  },
  toolFooter: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  pressed: { opacity: 0.8 },
});
