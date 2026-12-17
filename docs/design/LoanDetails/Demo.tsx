import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
  TextInput,
  SafeAreaView,
  BackHandler,
  Platform,
} from "react-native";
import List from "./CreditOffersScreen";
import Details, { s, Line, Button } from "./LoanDetailsScreen";
import type { Offer } from "./LoanDetailsScreen";
import {
  blank,
  applyResult,
  installment,
  validate,
  money,
  unit,
  percent,
} from "./loanMath";
import type { Session, Input } from "./loanMath";
const demo: Offer[] = [10, 5].map((years, i) => ({
  id: "ttk-" + years,
  bankId: "ttk",
  bankName: "ТТК Банка АД Скопје",
  creditType: "Станбени",
  bankLogo: require("./demo.png"),
  nominalRate: i ? 2.9 : 3.3,
  skt: i ? 3.43 : 3.35,
  maxAmount: 300000,
  maxTermMonths: 360,
  currency: "EUR",
  interestType: "mixed",
  fixedMonths: years * 12,
  isLoanSecured: true,
  foreignExchangeClause: true,
  incomeType: "Банката",
  updated: "17.12.2026",
  additionalData:
    "СУПЕР СТАНБЕН со ризико животно осигурување. Фиксна каматна стапка во првите " +
    years +
    " години. Потоа се применува променлива каматна стапка.",
  urlLoan:
    "https://www.ttk.com.mk/Web/ФИЗИЧКИ_ЛИЦА/Кредити/Кредити_со_ризико_животно_осигурување/СУПЕР_Станбен_кредит_" +
    years +
    ".aspx",
}));
type Screen = "list" | "detail" | "calculator" | "compare";
type Props = {
  onPDF?: (text: string) => Promise<void>;
  onShare?: (text: string) => Promise<void>;
};
export default function Demo({ onPDF, onShare }: Props) {
  const [route, go] = useState<Screen>("detail");
  const [session, setSession] = useState<Session>({
    offerId: demo[0].id,
    currency: "EUR",
    input: blank(),
  });
  const [saved, save] = useState<string[]>([]);
  const toggle = (id: string) =>
    save((ids) =>
      ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id],
    );
  const d = demo.find((x) => x.id === session.offerId)!;
  const back = () => go(route === "detail" ? "list" : "detail");
  React.useEffect(() => {
    if (Platform.OS !== "android" || route === "list") return;
    const h = BackHandler.addEventListener("hardwareBackPress", () => {
      back();
      return true;
    });
    return () => h.remove();
  }, [route]);
  return (
    <View style={s.page}>
      <View style={{ flex: 1, display: route === "list" ? "flex" : "none" }}>
        <List
          offers={demo}
          savedIds={saved}
          onToggleSaved={toggle}
          onOpenOffer={(offer, input) => {
            setSession({ offerId: offer.id, currency: offer.currency, input });
            go("detail");
          }}
        />
      </View>
      {route === "detail" && (
        <Details
          key={d.id}
          offer={d}
          input={session.input}
          onBack={back}
          saved={saved.includes(d.id)}
          onSave={() => toggle(d.id)}
          onClear={() => setSession({ ...session, input: blank() })}
          onCalculator={() => go("calculator")}
          onCompare={() => go("compare")}
          onPDF={onPDF}
          onShare={onShare}
        />
      )}
      {route === "calculator" && (
        <DemoCalculator
          d={d}
          initial={session.input}
          back={back}
          apply={(input) => {
            setSession((current) =>
              applyResult(current, { ...session, input }, d),
            );
            go("detail");
          }}
        />
      )}
      {route === "compare" && (
        <Comparison d={d} input={session.input} back={back} />
      )}
    </View>
  );
}
// Only for the standalone demo. Use the existing calculator route in the app.
function DemoCalculator({
  d,
  initial,
  back,
  apply,
}: {
  d: Offer;
  initial: Input;
  back: () => void;
  apply: (x: Input) => void;
}) {
  const [input, set] = useState(initial);
  const pay = installment(d, input),
    error = validate(d, input);
  function field(
    key: keyof Input,
    label: string,
    step: number,
    max: number | null,
  ) {
    const v = input[key];
    const change = (x: number | null) => set((prev) => ({ ...prev, [key]: x }));
    return (
      <View>
        <Text style={s.h2}>{label}</Text>
        <View style={[s.row, { backgroundColor: "#f1f4f8", borderRadius: 10 }]}>
          <Pressable
            style={s.touch}
            accessibilityLabel={"Намали " + label}
            onPress={() => change(Math.max(0, (v ?? 0) - step) || null)}
          >
            <Text style={s.title}>−</Text>
          </Pressable>
          <TextInput
            accessibilityLabel={label}
            keyboardType="number-pad"
            style={{
              flex: 1,
              minHeight: 52,
              textAlign: "center",
              fontSize: 18,
              color: "#123d68",
            }}
            value={v === null ? "" : money(v)}
            placeholder={key === "amount" ? "Внесете износ" : "Внесете рок"}
            onChangeText={(t) => {
              const str = t.replace(/[^0-9]/g, "").slice(0, 12);
              change(str ? Number(str) : null);
            }}
          />
          <Pressable
            accessibilityLabel={"Зголеми " + label}
            style={s.touch}
            onPress={() =>
              change(Math.min(max ?? Number.MAX_SAFE_INTEGER, (v ?? 0) + step))
            }
          >
            <Text style={s.title}>+</Text>
          </Pressable>
        </View>
        {max !== null && (
          <Text style={s.small}>
            Најмногу {money(max)}{" "}
            {key === "amount" ? unit(d.currency) : "месеци"}
          </Text>
        )}
      </View>
    );
  }
  return (
    <SafeAreaView style={s.page}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ padding: 20 }}
      >
        <Pressable style={s.row} onPress={back}>
          <Text style={s.link}>‹ Назад кон понудата</Text>
        </Pressable>
        <Text style={s.h2}>Кредитен калкулатор</Text>
        <Text style={s.bold}>{d.bankName}</Text>
        <Text style={s.gray}>
          {d.creditType} · {percent(d.nominalRate)}
        </Text>
        {field(
          "amount",
          "Износ на кредитот (" + unit(d.currency) + ")",
          1000,
          d.maxAmount,
        )}
        {field("months", "Рок на отплата (месеци)", 12, d.maxTermMonths)}
        <View style={[s.row, { flexWrap: "wrap" }]}>
          {[5, 10, 15, 20, 30]
            .filter((y) => !d.maxTermMonths || y * 12 <= d.maxTermMonths)
            .map((y) => (
              <Pressable
                key={y}
                style={[s.touch, { padding: 6 }]}
                onPress={() => set({ ...input, months: y * 12 })}
              >
                <Text style={s.link}>{y} год.</Text>
              </Pressable>
            ))}
        </View>
        {!!error && <Text style={{ color: "#993333" }}>{error}</Text>}
        {pay !== null && (
          <View style={[s.box, { marginVertical: 14 }]}>
            <Text style={s.gray}>Почетна месечна рата</Text>
            <Text style={s.rate}>
              {money(Math.round(pay))} {unit(d.currency)}
            </Text>
          </View>
        )}
        <Text style={s.small}>
          Информативна пресметка без дополнителни трошоци. Ратата може да се
          промени по фиксниот период.
        </Text>
      </ScrollView>
      <View style={s.footer}>
        <Button
          title="Примени во понудата"
          disabled={pay === null}
          press={() => apply(input)}
        />
      </View>
    </SafeAreaView>
  );
}
function Comparison({
  d,
  input,
  back,
}: {
  d: Offer;
  input: Input;
  back: () => void;
}) {
  const [chosen, choose] = useState(false);
  const other = demo.find((x) => x.id !== d.id)!;
  return (
    <SafeAreaView style={s.page}>
      <ScrollView contentContainerStyle={{ padding: 20 }}>
        <Pressable onPress={back} style={s.touch}>
          <Text style={s.link}>‹ Назад кон понудата</Text>
        </Pressable>
        <Text style={s.h2}>Споредба на понуди</Text>
        {[d, ...(chosen ? [other] : [])].map((o) => {
          const p = installment(o, input);
          return (
            <View key={o.id} style={[s.box, { marginBottom: 15 }]}>
              <Text style={s.bold}>
                {o.bankName} · {o.fixedMonths! / 12} год. фиксна
              </Text>
              {p !== null && (
                <Line
                  label="Почетна рата"
                  value={money(Math.round(p)) + " " + unit(o.currency)}
                />
              )}
              <Line label="СВТ" value={percent(o.skt)} />
              <Line label="Номинална камата" value={percent(o.nominalRate)} />
            </View>
          );
        })}
        {!chosen && (
          <>
            <Text style={s.h2}>Избери втора понуда</Text>
            <Button
              title={
                "ТТК · " +
                percent(other.nominalRate) +
                " · " +
                other.fixedMonths! / 12 +
                " год. фиксна"
              }
              press={() => choose(true)}
            />
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
