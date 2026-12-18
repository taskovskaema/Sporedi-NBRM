import { useIsFocused, useRouter, type Href } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
  type ImageSourcePropType,
  type LayoutChangeEvent,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppIcon } from '@/components/AppIcon';
import { AppText } from '@/components/AppText';
import { BankHeader } from '@/components/BankHeader';
import { ComparisonIcon } from '@/home/ComparisonIcon';
import { HeroBackground } from '@/home/HeroBackground';
import { useHomeTexts } from '@/home/homeTexts';
import { useTexts } from '@/i18n/language';
import { useIntro } from '@/intro/IntroProvider';
import { educationTool, toolList } from '@/navigation/tools';
import { HERO_TOP_COLOR } from '@/home/heroLayout';
import { colors, fonts, spacing, themed, useLargeText } from '@/theme';

const CARD_DROP = 36;

type MainCardProps = { title: string; hint: string; icon: ImageSourcePropType; href: Href };

function MainCard({ title, hint, icon, href }: MainCardProps) {
  const router = useRouter();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${title}. ${hint}`}
      onPress={() => router.navigate(href)}
      style={({ pressed }) => [styles.mainCard, pressed && styles.pressed]}>
      <Image source={icon} style={styles.mainIcon} />
      <AppText style={styles.mainTitle}>{title}</AppText>
      <AppText variant="label" muted>
        {hint}
      </AppText>
    </Pressable>
  );
}

export default function HomeScreen() {
  const t = useTexts();
  const home = useHomeTexts();
  const router = useRouter();
  const focused = useIsFocused();
  const largeText = useLargeText();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const { active, setHeroBottom } = useIntro();

  const measureHero = ({ nativeEvent }: LayoutChangeEvent) => {
    if (active) {
      setHeroBottom(nativeEvent.layout.height - CARD_DROP);
    }
  };

  return (
    <View style={styles.screen}>
      {focused ? <StatusBar style="light" /> : null}
      <ScrollView contentContainerStyle={{ paddingBottom: spacing.xl }}>
        <View onLayout={measureHero} style={{ paddingTop: insets.top + spacing.sm }}>
          <View style={styles.hero}>
            <HeroBackground />
          </View>
          <View style={styles.padded}>
            <BankHeader />
            <View style={{ height: Math.min(width * 0.4, height * 0.17) }} />
            <View style={styles.headlineRow}>
              <ComparisonIcon />
              <AppText color="white" accessibilityRole="header" style={styles.headline}>
                {home.headline}
              </AppText>
            </View>
            <AppText color="white" style={styles.intro}>
              {home.intro}
            </AppText>
            <View style={styles.mainCards}>
              <MainCard
                title={t.loans}
                hint={home.loansHint}
                icon={require('../../../assets/images/home/loans.png')}
                href="/loans"
              />
              <MainCard
                title={t.deposits}
                hint={home.depositsHint}
                icon={require('../../../assets/images/home/deposits.png')}
                href="/deposits"
              />
            </View>
          </View>
        </View>

        <View style={[styles.padded, styles.lower]}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={home.compareOffers}
            onPress={() => router.navigate('/compare')}
            style={({ pressed }) => [styles.compare, pressed && styles.pressed]}>
            <AppIcon name="compare" size={28} color={colors.onGold} />
            <AppText variant="heading" color="onGold" style={styles.bold}>
              {home.compareOffers}
            </AppText>
          </Pressable>

          <View style={styles.toolGrid}>
            {toolList(t).map(({ title, icon, href }) => (
              <Pressable
                key={title}
                accessibilityRole="button"
                accessibilityLabel={title}
                onPress={() => router.push(href)}
                style={({ pressed }) => [
                  styles.tool,
                  largeText && styles.wideTool,
                  pressed && styles.pressed,
                ]}>
                <AppIcon name={icon} size={28} />
                <AppText variant="label" color="navy" style={styles.toolTitle}>
                  {title}
                </AppText>
              </Pressable>
            ))}
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t.education}
            onPress={() => router.push(educationTool.href)}
            style={({ pressed }) => [styles.education, pressed && styles.pressed]}>
            <AppIcon name={educationTool.icon} size={28} />
            <AppText variant="label" color="navy" style={styles.educationTitle}>
              {t.education}
            </AppText>
            <AppIcon name="chevronRight" size={22} />
          </Pressable>
        </View>
      </ScrollView>
      <View style={[styles.statusStrip, { height: insets.top }]} />
    </View>
  );
}

const styles = themed(() =>
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: colors.bgLight },
    statusStrip: { position: 'absolute', top: 0, left: 0, right: 0, backgroundColor: HERO_TOP_COLOR },
    hero: { ...StyleSheet.absoluteFill, bottom: CARD_DROP },
    padded: { paddingHorizontal: spacing.lg },
    headlineRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
    headline: { flex: 1, fontFamily: fonts.semiBold, fontSize: 20, lineHeight: 27 },
    intro: { fontFamily: fonts.medium, marginTop: spacing.xs },
    mainCards: { flexDirection: 'row', gap: spacing.md, marginTop: spacing.lg },
    mainCard: {
      flex: 1,
      borderRadius: 20,
      padding: spacing.lg,
      backgroundColor: colors.surface,
      boxShadow: '0px 8px 20px rgba(1, 36, 82, 0.16)',
    },
    mainIcon: { width: 60, height: 60, tintColor: colors.navy, marginBottom: spacing.sm },
    mainTitle: { fontFamily: fonts.bold, fontSize: 20, lineHeight: 27, color: colors.navyDeep },
    lower: { gap: spacing.md, marginTop: spacing.md },
    compare: {
      minHeight: 60,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: spacing.sm,
      padding: spacing.md,
      borderRadius: 16,
      backgroundColor: colors.gold,
    },
    bold: { fontFamily: fonts.bold },
    toolGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
    tool: {
      flexGrow: 1,
      flexBasis: '29%',
      minHeight: 92,
      alignItems: 'center',
      gap: spacing.sm,
      paddingHorizontal: spacing.xs,
      paddingVertical: spacing.md,
      borderRadius: 14,
      backgroundColor: colors.surface,
    },
    wideTool: { flexBasis: '45%' },
    toolTitle: { fontFamily: fonts.semiBold, textAlign: 'center' },
    education: {
      minHeight: 60,
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.md,
      paddingHorizontal: spacing.lg,
      paddingVertical: spacing.md,
      borderRadius: 14,
      backgroundColor: colors.surface,
    },
    educationTitle: { flex: 1, fontFamily: fonts.semiBold },
    pressed: { opacity: 0.8 },
  }),
);
