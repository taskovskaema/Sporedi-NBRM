import React from 'react';
import {
  Image, Platform,
  ImageSourcePropType,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const COLORS = {
  navy: '#123D68',
  muted: '#5B6477',
  border: '#E4E8ED',
  chip: '#EDF2F6',
  white: '#FFFFFF',
};

export type LoanOfferCardProps = {
  bankName: string;
  promo?: boolean;
  bankLogo: ImageSourcePropType;
  creditType: string;
  skt: string;
  nominalRate: string;
  maxAmount: string;
  interestType?: 'fixed' | 'variable' | 'mixed';
  maxTermMonths?: number;
  saved: boolean;
  onToggleSaved: () => void;
  onPress: () => void;
};

const rateLabels = {
  fixed: 'Фиксна камата',
  variable: 'Променлива камата',
  mixed: 'Комбинирана камата',
} as const;

export default function LoanOfferCard({
  bankName,
  promo = false,
  bankLogo,
  creditType,
  skt,
  nominalRate,
  maxAmount,
  interestType,
  maxTermMonths,
  saved,
  onToggleSaved,
  onPress,
}: LoanOfferCardProps) {
  const { width, fontScale } = useWindowDimensions();
  const stacked = width < 340 || fontScale > 1.35;

  const metrics = [
    { label: 'Стапка на вкупни трошоци (СВТ)', value: skt },
    { label: 'Номинална каматна стапка', value: nominalRate },
    { label: 'Најголем износ', value: maxAmount },
  ];

  const rateLabel = interestType ? rateLabels[interestType] : undefined;
  const termLabel =
    typeof maxTermMonths === 'number' &&
    Number.isFinite(maxTermMonths) &&
    maxTermMonths > 0
      ? `До ${maxTermMonths} месеци`
      : undefined;

  return (
    <View style={styles.card}>
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={`${bankName}, ${promo ? 'Промотивна понуда, ' : ''}${creditType}. ${metrics.map(m => `${m.label}: ${m.value}`).join('. ')}. ${[rateLabel, termLabel].filter(Boolean).join('. ')}`}
        accessibilityHint="Отвори детали за понудата"
        style={({ pressed }) => [
          styles.content,
          pressed && styles.pressed,
        ]}
      >
        <View style={styles.header}>
          <Image
            source={bankLogo}
            style={styles.logo}
            resizeMode="contain"
            accessible={false}
          />
          <View style={styles.bankText}>
            <View style={styles.bankRow}>
              <Text style={styles.bankName}>{bankName}</Text>
              {promo && <View style={styles.promo}>
                <Ionicons name="pricetag-outline" size={13} color="#826721" />
                <Text style={styles.promoText}>Промо</Text>
              </View>}
            </View>
            <Text style={styles.creditType}>{creditType}</Text>
          </View>
        </View>

        {stacked ? (
          <View style={styles.stackedMetrics}>
            {metrics.map((metric) => (
              <View key={metric.label} style={styles.stackedMetric}>
                <Text style={styles.label}>{metric.label}</Text>
                <Text style={[styles.value, Platform.OS === "web" && metric.label === "Најголем износ" && {fontSize: 14}]}>{metric.value}</Text>
              </View>
            ))}
          </View>
        ) : (
          <View style={styles.metrics}>
            <View style={styles.metricRow}>
              {metrics.map((metric) => (
                <View key={metric.label} style={styles.column}>
                  <Text style={styles.label}>{metric.label}</Text>
                </View>
              ))}
            </View>
            <View style={styles.metricRow}>
              {metrics.map((metric) => (
                <View key={metric.label} style={styles.column}>
                  <Text
                    style={[styles.value, Platform.OS === "web" && metric.label === "Најголем износ" && {fontSize: 14}]}
                    numberOfLines={Platform.OS === "web" ? 2 : 1}
                    adjustsFontSizeToFit
                    minimumFontScale={0.75}
                  >
                    {metric.value}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        )}

        <View style={styles.divider} />

        <View style={styles.footer}>
          <View style={styles.footerInfo}>
            {rateLabel && (
              <View style={styles.rateChip}>
                {interestType === 'fixed' && (
                  <Ionicons
                    name="lock-closed-outline"
                    size={17}
                    color={COLORS.muted}
                  />
                )}
                <Text style={styles.footerText}>{rateLabel}</Text>
              </View>
            )}
            {rateLabel && termLabel && <View style={styles.dot} />}
            {termLabel && <Text style={styles.footerText}>{termLabel}</Text>}
          </View>

          <Ionicons
            name="chevron-forward"
            size={23}
            color={COLORS.muted}
          />
        </View>
      </Pressable>

      <Pressable
        onPress={onToggleSaved}
        accessibilityRole="button"
        accessibilityLabel={saved ? 'Отстрани од зачувани' : 'Зачувај понуда'}
        accessibilityState={{ selected: saved }}
        style={({ pressed }) => [
          styles.favorite,
          pressed && { opacity: 0.55 },
        ]}
      >
        <Ionicons
          name={saved ? 'heart' : 'heart-outline'}
          size={28}
          color={saved ? COLORS.navy : COLORS.muted}
        />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
    marginBottom: 12,
  },
  content: {
    paddingHorizontal: 14,
    paddingTop: 15,
    paddingBottom: 12,
  },
  pressed: {
    backgroundColor: '#F7F9FB',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingRight: 40,
    gap: 10,
  },
  logo: {
    width: 43,
    height: 43,
  },
  bankText: {
    flex: 1,
    minWidth: 0,
  },
  bankRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 6 },
  promo: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 7,
    paddingVertical: 4, borderRadius: 6, borderWidth: 1, borderColor: '#e9dbb1', backgroundColor: '#faf5e7' },
  promoText: { color: '#826721', fontSize: 11, fontWeight: '600' },
  bankName: {
    flexShrink: 1,
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.navy,
  },
  creditType: {
    marginTop: 3,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.muted,
  },
  favorite: {
    position: 'absolute',
    top: 9,
    right: 9,
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  metrics: {
    marginTop: 19,
    gap: 7,
  },
  metricRow: {
    flexDirection: 'row',
    gap: 8,
  },
  column: {
    flex: 1,
    minWidth: 0,
  },
  label: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '400',
    color: COLORS.muted,
  },
  value: {
    fontSize: 21,
    fontWeight: '700',
    color: COLORS.navy,
    fontVariant: ['tabular-nums'],
  },
  stackedMetrics: {
    marginTop: 16,
    gap: 10,
  },
  stackedMetric: {
    gap: 4,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: COLORS.border,
    marginTop: 15,
    marginBottom: 11,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 5,
  },
  footerInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 7,
  },
  rateChip: {
    backgroundColor: COLORS.chip,
    borderRadius: 20,
    paddingHorizontal: 9,
    paddingVertical: 6,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    maxWidth: '100%',
  },
  dot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: COLORS.muted,
  },
  footerText: {
    color: COLORS.muted,
    fontSize: 12,
    flexShrink: 1,
  },
});
