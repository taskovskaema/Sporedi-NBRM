import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Pressable,
  Image,
  Modal,
  Linking,
  Share,
  SafeAreaView,
  Alert,
} from "react-native";
import { Ionicons as I } from "@expo/vector-icons";
import type { CreditOffer } from "./CreditOffersScreen";
import type { Input } from "./loanMath";
import { money, unit, percent, installment, validate } from "./loanMath";
export type Offer = CreditOffer & {
  fixedMonths?: number;
  additionalData?: string;
  updated?: string;
  urlLoan?: string;
};
type Props = {
  offer: Offer;
  input: Input;
  saved: boolean;
  onBack: () => void;
  onSave: () => void;
  onClear: () => void;
  onCalculator: () => void;
  onCompare: () => void;
  onPDF?: (text: string) => Promise<void>;
  onShare?: (text: string) => Promise<void>;
};
const blue = "#123d68",
  ink = "#202b40",
  gray = "#607187",
  border = "#e4e9ef";
type Icon = React.ComponentProps<typeof I>["name"];
const icon = (name: Icon, size = 21, color = blue) => (
  <I name={name} size={size} color={color} />
);
export function Button({
  title,
  press,
  disabled = false,
  symbol,
}: {
  title: string;
  press: () => void;
  disabled?: boolean;
  symbol?: Icon;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={press}
      style={[s.primary, disabled && { opacity: 0.4 }]}
    >
      {symbol && icon(symbol, 21, "white")}
      <Text style={s.white}>{title}</Text>
    </Pressable>
  );
}
export function Line({ label, value }: { label: string; value: string }) {
  return (
    <View style={s.line}>
      <Text style={s.gray}>{label}</Text>
      <Text style={s.right}>{value}</Text>
    </View>
  );
}
const yes = (v?: boolean | null) => (v == null ? "—" : v ? "Да" : "Не");
export default function LoanDetailsScreen({
  offer: d,
  input,
  saved,
  onBack,
  onSave,
  onClear,
  onCalculator,
  onCompare,
  onPDF,
  onShare,
}: Props) {
  const [conditions, setConditions] = useState(false),
    [more, setMore] = useState(false);
  const [sheet, show] = useState<[string, string] | null>(null);
  const cur = unit(d.currency),
    pay = installment(d, input),
    error = validate(d, input);
  const { amount: a, months: n } = input;
  const url = d.urlLoan?.trim();
  const link =
    url && /^https:\/\/[^\s/]+(?:\/[^\s]*)?$/i.test(url) ? url : null;
  const rateType = d.interestType
    ? { fixed: "Фиксна", mixed: "Комбинирана", variable: "Варијабилна" }[
        d.interestType
      ]
    : "—";
  const period =
    d.interestType === "mixed" && d.fixedMonths && d.fixedMonths > 0
      ? "Фиксна првите " +
        (d.fixedMonths % 12 === 0
          ? d.fixedMonths / 12 + " год."
          : d.fixedMonths + " мес.") +
        ", потоа променлива"
      : "";
  const limits = [
    [
      "Најголем износ",
      d.maxAmount === null ? "—" : money(d.maxAmount) + " " + cur,
    ],
    [
      "Максимален рок",
      d.maxTermMonths === null ? "—" : d.maxTermMonths + " месеци",
    ],
    ["Тип на камата", rateType],
  ];
  const other = [
    ["Валутна клаузула", yes(d.foreignExchangeClause)],
    ["Обезбеден кредит", yes(d.isLoanSecured)],
    ["Примања во", d.incomeType || "—"],
  ];
  const note =
    "Информативна пресметка со еднакви месечни рати според почетната номинална стапка, без дополнителни трошоци. При промена на каматата се менува и ратата.";
  const summary = [
    d.bankName,
    d.creditType,
    d.promo ? "Промотивна понуда" : "",
    "СВТ " + percent(d.skt),
    "Номинална каматна стапка " + percent(d.nominalRate),
    period,
    ...[...limits, ...other].map((r) => r.join(" — ")),
    d.additionalData,
    d.updated && "Ажурирано на " + d.updated,
    link,
    "Конечните услови ги утврдува банката.",
  ]
    .filter(Boolean)
    .join("\n");
  const pdfText =
    summary +
    (pay !== null && a && n
      ? "\n\nЛична пресметка\n" +
        money(a) +
        " " +
        cur +
        " · " +
        n +
        " месеци\nПочетна месечна рата " +
        money(Math.round(pay)) +
        " " +
        cur +
        "\n" +
        note
      : "");
  const hint =
    error ||
    (a
      ? "За кредит од " + money(a) + " " + cur + ", изберете рок на отплата."
      : n
        ? "Внесете износ за рок од " + n + " месеци."
        : "Внесете износ и рок за информативна пресметка.");
  async function send(pdf: boolean) {
    show(null);
    try {
      if (pdf && onPDF) await onPDF(pdfText);
      else if (onShare) await onShare(summary);
      else await Share.share({ message: summary });
    } catch {
      Alert.alert("Обидете се повторно", "Споделувањето или извозот не успеа.");
    }
  }
  function rate(label: string, value: number | null, body: string) {
    return (
      <View style={{ flex: 1, gap: 6 }}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={"Објаснување за " + label}
          onPress={() => show([label, body])}
          style={[s.row, { minHeight: 44 }]}
        >
          <Text style={[s.gray, { fontSize: 13, flex: 1 }]}>{label}</Text>
          {icon("information-circle-outline", 17, gray)}
        </Pressable>
        <Text style={s.rate}>{percent(value)}</Text>
      </View>
    );
  }
  function fold(label: string, open: boolean, set: (v: boolean) => void) {
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        style={[s.line, { minHeight: 58 }]}
        onPress={() => set(!open)}
      >
        <Text style={s.bold}>{label}</Text>
        {icon(open ? "chevron-up" : "chevron-down", 18)}
      </Pressable>
    );
  }
  return (
    <SafeAreaView style={s.page}>
      <View style={s.top}>
        <Pressable style={s.row} onPress={onBack}>
          {icon("chevron-back")}
          <Text style={s.link}>Кредити</Text>
        </Pressable>
        <View style={s.row}>
          <Pressable
            style={s.touch}
            accessibilityLabel="Сподели или преземи"
            onPress={() => show(["Зачувај и сподели", ""])}
          >
            {icon("share-outline", 24)}
          </Pressable>
          <Pressable
            style={s.touch}
            accessibilityState={{ selected: saved }}
            accessibilityLabel={saved ? "Отстрани од зачувани" : "Зачувај"}
            onPress={onSave}
          >
            {icon(saved ? "heart" : "heart-outline", 24)}
          </Pressable>
        </View>
      </View>
      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 22 }}
      >
        <View style={[s.row, { marginVertical: 23, gap: 13 }]}>
          <Image
            source={d.bankLogo}
            resizeMode="contain"
            style={{ width: 52, height: 52, borderRadius: 11 }}
          />
          <View style={{ flex: 1, gap: 4 }}>
            <View style={[s.row, { flexWrap: "wrap" }]}>
              <Text style={s.title}>{d.bankName}</Text>
              {d.promo === true && <Text style={s.promo}>Промо</Text>}
            </View>
            <Text style={s.gray}>{d.creditType}</Text>
          </View>
        </View>
        {pay !== null && a && n ? (
          <View style={s.box}>
            <Pressable
              onPress={() => show(["Месечна рата", note])}
              style={s.row}
            >
              <Text style={[s.gray, { fontSize: 14 }]}>
                Проценета почетна месечна рата
              </Text>
              {icon("information-circle-outline", 18)}
            </Pressable>
            <Text style={[s.rate, { fontSize: 33, marginVertical: 10 }]}>
              {money(Math.round(pay))} {cur}
            </Text>
            <View
              style={[
                s.row,
                { justifyContent: "space-between", flexWrap: "wrap" },
              ]}
            >
              <View>
                <Text style={s.small}>Износ на кредитот</Text>
                <Text style={s.bold}>
                  {money(a)} {cur}
                </Text>
              </View>
              <View>
                <Text style={s.small}>Рок на отплата</Text>
                <Text style={s.bold}>{n} месеци</Text>
              </View>
            </View>
            <View
              style={[
                s.row,
                {
                  justifyContent: "space-between",
                  marginTop: 12,
                  borderTopWidth: 1,
                  borderColor: border,
                  flexWrap: "wrap",
                },
              ]}
            >
              <Pressable style={s.row} onPress={onCalculator}>
                {icon("create-outline", 16)}
                <Text style={s.link}>Промени пресметка</Text>
              </Pressable>
              <Pressable style={s.touch} onPress={onClear}>
                <Text style={s.small}>Исчисти</Text>
              </Pressable>
            </View>
          </View>
        ) : (
          <Pressable style={[s.row, s.box, { gap: 12 }]} onPress={onCalculator}>
            <View style={s.tile}>{icon("calculator-outline", 25)}</View>
            <View style={{ flex: 1, gap: 5 }}>
              <Text style={s.bold}>Пресметај месечна рата</Text>
              <Text style={[s.small, { fontSize: 13 }]}>{hint}</Text>
            </View>
            {icon("chevron-forward", 18)}
          </Pressable>
        )}
        <Text style={s.h2}>Финансиски услови</Text>
        <View
          style={{
            flexDirection: "row",
            gap: 14,
            paddingBottom: 18,
            borderBottomWidth: 1,
            borderColor: border,
          }}
        >
          {rate(
            "Стапка на вкупни трошоци (СВТ)",
            d.skt,
            "Годишна стапка што ги опфаќа каматата и другите вклучени трошоци на кредитот.",
          )}
          <View style={{ width: 1, backgroundColor: border }} />
          <View style={{ flex: 1 }}>
            {rate(
              "Номинална каматна стапка",
              d.nominalRate,
              "Стапката за пресметка на каматата на кредитот. Не ги вклучува сите дополнителни трошоци.",
            )}
            {!!period && <Text style={s.small}>{period}</Text>}
          </View>
        </View>
        {limits.map(([label, value]) => (
          <Line key={label} label={label} value={value} />
        ))}
        {fold("Услови за кредитот", conditions, setConditions)}
        {conditions &&
          other.map(([label, value]) => (
            <Line key={label} label={label} value={value} />
          ))}
        {!!d.additionalData && (
          <>
            {fold("Дополнителни информации", more, setMore)}
            {more && (
              <Text selectable style={[s.gray, { marginVertical: 12 }]}>
                {d.additionalData}
              </Text>
            )}
          </>
        )}
        <Text style={[s.small, { marginTop: 18 }]}>Извор: {d.bankName}</Text>
        {!!d.updated && (
          <Text style={s.small}>Последно ажурирање: {d.updated}</Text>
        )}
        {!!link && (
          <Pressable
            accessibilityRole="link"
            style={s.row}
            onPress={() =>
              Linking.openURL(link).catch(() =>
                Alert.alert("Линкот не може да се отвори."),
              )
            }
          >
            <Text style={s.link}>Повеќе на страницата на банката</Text>
            {icon("open-outline", 16)}
          </Pressable>
        )}
        <Text style={s.small}>
          Податоците и пресметките се информативни. Конечните услови ги утврдува
          банката.
        </Text>
      </ScrollView>
      <View style={s.footer}>
        <Button
          title="Додај во споредба"
          symbol="swap-horizontal"
          press={onCompare}
        />
      </View>
      <Modal
        transparent
        visible={!!sheet}
        animationType="slide"
        onRequestClose={() => show(null)}
      >
        <View style={s.overlay}>
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={() => show(null)}
            accessibilityLabel="Затвори"
          />
          <View style={s.sheet}>
            <View style={[s.row, { justifyContent: "space-between" }]}>
              <Text style={s.title}>{sheet?.[0]}</Text>
              <Pressable
                style={s.touch}
                onPress={() => show(null)}
                accessibilityLabel="Затвори"
              >
                {icon("close")}
              </Pressable>
            </View>
            {sheet?.[1] ? (
              <Text style={s.gray}>{sheet[1]}</Text>
            ) : (
              <>
                {onPDF && (
                  <Pressable style={s.line} onPress={() => send(true)}>
                    <Text style={s.link}>
                      Преземи PDF{pay !== null ? " со пресметка" : ""}
                    </Text>
                    {icon("download-outline")}
                  </Pressable>
                )}
                <Pressable style={s.line} onPress={() => send(false)}>
                  <Text style={s.link}>Сподели понуда</Text>
                  {icon("share-outline")}
                </Pressable>
              </>
            )}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
export const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: "white" },
  top: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderColor: border,
  },
  row: { flexDirection: "row", alignItems: "center", gap: 6, minHeight: 20 },
  touch: {
    minWidth: 44,
    minHeight: 44,
    justifyContent: "center",
    alignItems: "center",
  },
  title: {
    fontWeight: "700",
    color: blue,
    fontSize: 20,
    letterSpacing: -0.4,
    flexShrink: 1,
  },
  bold: {
    fontSize: 15,
    lineHeight: 21,
    fontWeight: "600",
    color: blue,
    flexShrink: 1,
  },
  gray: { color: gray, fontSize: 15, lineHeight: 21, flexShrink: 1 },
  small: { fontSize: 12, color: gray, lineHeight: 18, flexShrink: 1 },
  link: { color: blue, fontWeight: "600", fontSize: 14, flexShrink: 1 },
  box: {
    padding: 15,
    borderRadius: 14,
    backgroundColor: "#eff4f9",
    minHeight: 92,
  },
  tile: {
    width: 44,
    height: 46,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "white",
  },
  promo: {
    color: "#826721",
    backgroundColor: "#faf5e7",
    borderWidth: 1,
    borderColor: "#e9dbb1",
    padding: 5,
    fontSize: 11,
    borderRadius: 6,
  },
  rate: { fontSize: 26, letterSpacing: -0.6, fontWeight: "700", color: blue },
  h2: {
    fontSize: 18,
    color: ink,
    marginTop: 25,
    marginBottom: 15,
    fontWeight: "700",
  },
  line: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 10,
    alignItems: "center",
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderColor: border,
  },
  right: {
    color: blue,
    fontSize: 15,
    fontWeight: "600",
    textAlign: "right",
    flexShrink: 1,
  },
  footer: { borderTopWidth: 1, borderColor: border, padding: 15 },
  primary: {
    backgroundColor: "#103b65",
    minHeight: 52,
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "row",
    gap: 8,
    borderRadius: 11,
  },
  white: { fontWeight: "600", fontSize: 16, color: "white" },
  overlay: {
    flex: 1,
    backgroundColor: "#112c4b55",
    justifyContent: "flex-end",
  },
  sheet: {
    backgroundColor: "white",
    borderTopLeftRadius: 23,
    borderTopRightRadius: 23,
    padding: 20,
    paddingBottom: 40,
    gap: 12,
  },
});
