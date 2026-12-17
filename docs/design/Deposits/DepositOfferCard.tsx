import React from "react";
import {
  Text,
  View,
  Image,
  Pressable,
  StyleSheet,
  useWindowDimensions,
} from "react-native";
import { Ionicons as Icon } from "@expo/vector-icons";
import { fmt, pct } from "./depositData";
import type { Deposit } from "./depositData";
export const navy = "#123d68",
  ink = "#20263d",
  line = "#e1e6ec",
  muted = "#606b7a",
  soft = "#f1f4f8";
type Props = {
  offer: Deposit;
  saved: boolean;
  interest: number | null;
  onSave: () => void;
  onInfo: () => void;
  onOpen?: (d: Deposit) => void;
};
export default function DepositOfferCard({
  offer: d,
  saved,
  interest,
  onSave,
  onInfo,
  onOpen,
}: Props) {
  const { width, fontScale } = useWindowDimensions();
  const stack = width < 345 || fontScale > 1.2;
  const values = [
    ["Номинална каматна стапка", pct(d.rate)],
    [
      "Минимален износ",
      d.minAmount === null ? "—" : fmt(d.minAmount) + " " + d.currency,
    ],
    [
      "Рок на депозитот",
      d.sight ? "По видување" : d.months === null ? "—" : d.months + " мес.",
    ],
  ];
  return (
    <View style={s.card}>
      <View style={s.row}>
        {d.logo ? (
          <Image source={d.logo} resizeMode="contain" style={s.logo} />
        ) : (
          <View style={s.logo}>
            <Text
              style={{
                color: d.initials === "М" ? "#00735b" : navy,
                fontSize: d.initials === "М" ? 23 : 13,
                fontWeight: "800",
              }}
            >
              {d.initials}
            </Text>
          </View>
        )}
        <View style={[s.row, { flex: 1, flexWrap: "wrap", gap: 6 }]}>
          <Text style={s.bank}>{d.bank}</Text>
          {d.promo && (
            <View style={s.promo}>
              <Icon name="pricetag-outline" size={13} color="#826721" />
              <Text
                style={{ color: "#826721", fontWeight: "600", fontSize: 11 }}
              >
                Промо
              </Text>
            </View>
          )}
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={saved ? "Отстрани од зачувани" : "Зачувај понуда"}
          accessibilityState={{ selected: saved }}
          onPress={onSave}
          style={s.touch}
        >
          <Icon
            name={saved ? "heart" : "heart-outline"}
            size={25}
            color={saved ? navy : muted}
          />
        </Pressable>
      </View>
      <Pressable
        disabled={!onOpen}
        onPress={() => onOpen?.(d)}
        style={{ gap: 13 }}
      >
        <View
          style={{
            flexDirection: stack ? "column" : "row",
            gap: 7,
            marginTop: 12,
          }}
        >
          {values.map(([label, value], i) => (
            <View
              key={label}
              style={
                stack
                  ? s.stacked
                  : {
                      flex: i === 0 ? 1.12 : i === 1 ? 1.2 : 0.94,
                      justifyContent: "space-between",
                      gap: 7,
                    }
              }
            >
              <Text
                style={[
                  s.label,
                  { textAlign: !stack && i === 2 ? "right" : "left" },
                ]}
              >
                {label}
              </Text>
              <Text
                adjustsFontSizeToFit
                numberOfLines={1}
                minimumFontScale={0.72}
                style={[
                  s.value,
                  { textAlign: stack || i === 2 ? "right" : "left" },
                ]}
              >
                {value}
              </Text>
            </View>
          ))}
        </View>
        <View style={s.foot}>
          {d.rateType === "Фиксна" && (
            <Icon name="lock-closed-outline" size={16} color={muted} />
          )}
          <Text style={{ fontSize: 13, color: muted }}>
            {d.rateType} камата
          </Text>
        </View>
      </Pressable>
      {interest !== null && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Како се пресметува каматата?"
          onPress={onInfo}
          style={s.earn}
        >
          <View style={[s.row, { gap: 4 }]}>
            <Text style={{ color: navy, fontSize: 13, fontWeight: "500" }}>
              Проценета камата
            </Text>
            <Icon name="information-circle-outline" size={18} color="#557494" />
          </View>
          <Text style={s.value}>
            {fmt(interest)} {d.currency}
          </Text>
        </Pressable>
      )}
    </View>
  );
}
const s = StyleSheet.create({
  card: {
    backgroundColor: "white",
    borderColor: line,
    borderWidth: 1,
    borderRadius: 15,
    padding: 13,
    marginBottom: 12,
  },
  row: { flexDirection: "row", alignItems: "center", gap: 9 },
  touch: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  logo: {
    width: 34,
    height: 34,
    borderRadius: 6,
    backgroundColor: soft,
    alignItems: "center",
    justifyContent: "center",
  },
  bank: {
    fontSize: 15,
    lineHeight: 20,
    fontWeight: "700",
    color: navy,
    flexShrink: 1,
  },
  promo: {
    flexDirection: "row",
    gap: 4,
    alignItems: "center",
    backgroundColor: "#faf5e7",
    borderColor: "#e9dbb1",
    borderWidth: 1,
    borderRadius: 6,
    paddingVertical: 4,
    paddingHorizontal: 7,
  },
  label: { fontSize: 12, lineHeight: 16, color: muted, flexShrink: 1 },
  value: {
    fontSize: 17,
    letterSpacing: -0.4,
    fontWeight: "700",
    color: navy,
    flexShrink: 1,
  },
  stacked: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  foot: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderTopWidth: 1,
    borderColor: line,
    paddingTop: 11,
  },
  earn: {
    marginTop: 12,
    backgroundColor: "#eff4f9",
    minHeight: 54,
    borderRadius: 9,
    padding: 11,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: 6,
  },
});
