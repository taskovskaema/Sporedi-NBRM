import { Image, Pressable, StyleSheet, View } from 'react-native';

import { AppIcon } from '@/components/AppIcon';
import { AppText } from '@/components/AppText';
import { HERO_TOP_COLOR } from '@/home/heroLayout';
import { colors, fonts, spacing, themed } from '@/theme';

const COIN = 60;

type CalcHeroProps =
  | { state: 'empty'; title: string; onChoose: () => void }
  | { state: 'pending'; label: string; message: string }
  | {
      state: 'result';
      label: string;
      value: string;
      unit: string;
      rows: readonly { label: string; value: string }[];
      note?: string;
    };

export function CalcHero(props: CalcHeroProps) {
  return (
    <View style={styles.hero}>
      <Image
        source={require('../../assets/images/home/hero-ornament.webp')}
        style={styles.ornament}
        resizeMode="cover"
        fadeDuration={0}
        accessibilityElementsHidden
        importantForAccessibility="no"
      />
      {props.state === 'empty' ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={props.title}
          onPress={props.onChoose}
          style={({ pressed }) => [styles.arch, styles.dashed, pressed && styles.pressed]}>
          <View style={styles.plus}>
            <AppIcon name="add" size={36} color={colors.onGold} />
          </View>
          <AppText style={styles.chooseText}>{props.title}</AppText>
        </Pressable>
      ) : (
        <View style={styles.arch} accessibilityLiveRegion="polite">
          <AppText style={styles.label}>{props.label}</AppText>
          {props.state === 'result' ? (
            <>
              <AppText style={styles.value} adjustsFontSizeToFit numberOfLines={1}>
                {props.value}
              </AppText>
              <AppText style={styles.unit}>{props.unit}</AppText>
              {props.rows.length > 0 ? (
                <View style={styles.rows}>
                  {props.rows.map((row) => (
                    <View key={row.label} style={styles.row}>
                      <AppText color="white" style={styles.rowLabel}>
                        {row.label}
                      </AppText>
                      <AppText color="white" style={styles.rowValue}>
                        {row.value}
                      </AppText>
                    </View>
                  ))}
                </View>
              ) : null}
              {props.note ? (
                <AppText variant="caption" style={styles.note}>
                  {props.note}
                </AppText>
              ) : null}
            </>
          ) : (
            <AppText style={styles.pending}>{props.message}</AppText>
          )}
        </View>
      )}
      <Image
        source={require('../../assets/images/intro/coin.png')}
        style={styles.coin}
        resizeMode="contain"
        accessibilityElementsHidden
        importantForAccessibility="no"
      />
    </View>
  );
}

const styles = themed(() =>
  StyleSheet.create({
    hero: {
      marginHorizontal: -spacing.lg,
      marginTop: -spacing.lg,
      paddingTop: COIN / 2 + spacing.sm,
      paddingHorizontal: spacing.xl,
      overflow: 'hidden',
      backgroundColor: HERO_TOP_COLOR,
    },
    ornament: { position: 'absolute', left: -60, right: -60, top: 0, height: 280, opacity: 0.3 },
    arch: {
      alignItems: 'center',
      gap: spacing.xs,
      minHeight: 230,
      paddingTop: COIN / 2 + spacing.lg,
      paddingHorizontal: spacing.lg,
      paddingBottom: spacing.xl,
      borderTopLeftRadius: 500,
      borderTopRightRadius: 500,
      borderWidth: 2,
      borderBottomWidth: 0,
      borderColor: colors.gold,
      backgroundColor: HERO_TOP_COLOR,
    },
    dashed: { borderStyle: 'dashed', justifyContent: 'center', gap: spacing.md },
    pressed: { opacity: 0.85 },
    plus: {
      width: 76,
      height: 76,
      borderRadius: 38,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.gold,
    },
    chooseText: { fontFamily: fonts.bold, fontSize: 22, lineHeight: 30, color: colors.white },
    coin: { position: 'absolute', top: spacing.sm, alignSelf: 'center', width: COIN, height: COIN },
    label: { fontFamily: fonts.semiBold, fontSize: 18, lineHeight: 25, color: colors.white, textAlign: 'center' },
    value: { fontFamily: fonts.bold, fontSize: 52, lineHeight: 62, color: colors.gold, textAlign: 'center' },
    unit: { fontFamily: fonts.semiBold, fontSize: 18, lineHeight: 24, color: colors.white },
    rows: {
      alignSelf: 'stretch',
      gap: spacing.sm,
      marginTop: spacing.md,
      paddingTop: spacing.md,
      borderTopWidth: 1,
      borderTopColor: '#547092',
    },
    row: { flexDirection: 'row', justifyContent: 'space-between', gap: spacing.sm },
    rowLabel: { flexShrink: 1 },
    rowValue: { fontFamily: fonts.bold },
    note: { color: '#DCE5F0', textAlign: 'center', marginTop: spacing.xs },
    pending: { color: '#DCE5F0', textAlign: 'center', marginTop: spacing.sm },
  }),
);
