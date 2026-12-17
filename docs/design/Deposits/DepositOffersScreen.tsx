import React, { useState } from "react";
import {
  View,
  Text,
  FlatList,
  Modal,
  ScrollView,
  Pressable,
  TextInput,
  Keyboard,
  SafeAreaView,
  StyleSheet,
  useWindowDimensions,
} from "react-native";
import { Ionicons as I } from "@expo/vector-icons";
import Card, { navy, ink, muted, line, soft } from "./DepositOfferCard";
import { estimate, examples, fmt, pct, terms, termLabel } from "./depositData";
import type { Deposit } from "./depositData";
type Props = {
  offers?: readonly Deposit[];
  savedIds?: readonly string[];
  onToggleSaved?: (id: string) => void;
  onOpenOffer?: (offer: Deposit) => void;
  showBrand?: boolean;
  deadlineMonths?: readonly number[];
};
const cats = ["Сите депозити", "Промотивни понуди", "Зачувани"];
const sorts = [
  "Највисока каматна стапка",
  "Најнизок минимален износ",
  "Најкраток рок",
];
const titles = {
  category: "Депозити",
  filters: "Филтри",
  sort: "Подреди понуди",
  term: "Рок на депозитот",
  info: "Проценета камата",
};
const empty = () => ({ banks: [] as string[], type: "Сите" });
const toggle = (a: readonly string[], x: string) =>
  a.includes(x) ? a.filter((v) => v !== x) : [...a, x];
export default function DepositOffersScreen({
  offers = examples,
  savedIds,
  onToggleSaved,
  onOpenOffer,
  showBrand = true,
  deadlineMonths = terms,
}: Props) {
  const [panel, setPanel] = useState<keyof typeof titles | null>(null);
  const [category, setCategory] = useState(0),
    [sort, setSort] = useState(0);
  const [local, setLocal] = useState<string[]>([]);
  const [currency, setCurrency] = useState("МКД");
  const [amount, setAmount] = useState(offers === examples ? "300000" : "");
  const [term, setTerm] = useState<number | null>(12);
  const [submitted, setSubmitted] = useState(false);
  const [filters, setFilters] = useState(empty),
    [draft, setDraft] = useState(empty);
  const [detail, setDetail] = useState<Deposit | null>(null);
  const [limit, setLimit] = useState(2);
  const { width, fontScale } = useWindowDimensions();
  const stack = width < 350 || fontScale > 1.15;
  const saved = savedIds ?? local;
  const banks = [...new Set(offers.map((o) => o.bank))];
  const count =
    Number(filters.type !== "Сите") + Number(!!filters.banks.length);
  const rows = offers
    .filter(
      (o) =>
        o.currency === currency &&
        (category === 0 || (category === 1 ? o.promo : saved.includes(o.id))) &&
        (!submitted ||
          !amount ||
          (o.minAmount !== null && o.minAmount <= Number(amount))) &&
        (!submitted ||
          term === null ||
          (term === 0 ? o.sight : !o.sight && o.months === term)) &&
        (filters.type === "Сите" || filters.type === o.rateType) &&
        (!filters.banks.length || filters.banks.includes(o.bank)),
    )
    .sort((a, b) =>
      sort === 0
        ? (b.rate ?? -Infinity) - (a.rate ?? -Infinity)
        : sort === 1
          ? (a.minAmount ?? Infinity) - (b.minAmount ?? Infinity)
          : (a.months ?? Infinity) - (b.months ?? Infinity),
    );
  const close = () => setPanel(null);
  function show(p: keyof typeof titles) {
    Keyboard.dismiss();
    setDraft(filters);
    setPanel(p);
  }
  const action = (label: string, fn: () => void) => (
    <Pressable accessibilityRole="button" onPress={fn} style={s.primary}>
      <Text style={s.white}>{label}</Text>
    </Pressable>
  );
  const pick = (
    label: string,
    selected: boolean,
    fn: () => void,
    icon?: React.ComponentProps<typeof I>["name"],
  ) => (
    <Pressable
      key={label}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={fn}
      style={s.option}
    >
      {icon && (
        <I
          name={icon}
          size={21}
          color={icon === "pricetag-outline" ? "#a68d49" : navy}
        />
      )}
      <Text style={[s.body, { flex: 1 }, selected && s.selected]}>{label}</Text>
      {selected && <I name="checkmark" size={22} color={navy} />}
    </Pressable>
  );
  const down = <I name="chevron-down" size={17} color={navy} />;
  const interest = detail ? estimate(detail, Number(amount), term) : null;
  const header = (
    <View>
      {showBrand && (
        <View style={s.brand}>
          <I name="business-outline" size={25} color="#a68d49" />
          <Text style={s.small}>Народна банка</Text>
        </View>
      )}
      <View style={[s.row, { marginVertical: 16, flexWrap: "wrap" }]}>
        <Text style={s.title}>Депозити</Text>
        <View style={s.switch}>
          {["МКД", "ЕУР"].map((c) => (
            <Pressable
              key={c}
              accessibilityRole="button"
              accessibilityState={{ selected: currency === c }}
              style={[s.unit, currency === c && { backgroundColor: navy }]}
              onPress={() => {
                if (c !== currency) {
                  setCurrency(c);
                  setAmount("");
                  setSubmitted(false);
                  setLimit(2);
                }
              }}
            >
              <Text style={[s.small, currency === c && { color: "white" }]}>
                {c}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>
      <View style={[s.row, { marginBottom: 18 }]}>
        <Pressable
          onPress={() => show("category")}
          style={[s.control, { flex: 1 }]}
        >
          <Text style={[s.label, { flex: 1 }]}>{cats[category]}</Text>
          {down}
        </Pressable>
        <Pressable
          onPress={() => show("filters")}
          style={[s.control, { borderColor: navy }]}
        >
          <I name="options-outline" color={navy} size={20} />
          <Text style={s.selected}>
            Филтри{count ? " (" + count + ")" : ""}
          </Text>
        </Pressable>
      </View>
      <View style={{ flexDirection: stack ? "column" : "row", gap: 12 }}>
        <View style={stack ? undefined : s.flex}>
          <Text
            style={[s.label, !stack && { minHeight: width < 375 ? 37 : 20 }]}
          >
            Износ на депозитот
          </Text>
          <View style={s.field}>
            <TextInput
              accessibilityLabel="Износ на депозитот"
              style={[s.value, s.flex]}
              keyboardType="number-pad"
              placeholder="300.000"
              placeholderTextColor={muted}
              value={amount ? fmt(Number(amount)) : ""}
              onChangeText={(v) => {
                setAmount(v.replace(/\D/g, "").slice(0, 12));
                setSubmitted(false);
              }}
            />
            <Text style={{ fontSize: 11, color: muted }}>{currency}</Text>
          </View>
        </View>
        <View style={stack ? undefined : s.flex}>
          <Text
            style={[s.label, !stack && { minHeight: width < 375 ? 37 : 20 }]}
          >
            Рок на депозитот
          </Text>
          <Pressable onPress={() => show("term")} style={s.field}>
            <Text style={[s.selected, s.flex]}>{termLabel(term)}</Text>
            {down}
          </Pressable>
        </View>
      </View>
      <View style={[s.row, { marginVertical: 14 }]}>
        <View style={s.flex}>
          {action("Прикажи понуди", () => {
            Keyboard.dismiss();
            setSubmitted(true);
            setLimit(2);
          })}
        </View>
        <Pressable
          accessibilityLabel="Исчисти"
          style={s.clear}
          onPress={() => {
            setAmount("");
            setTerm(null);
            setSubmitted(false);
          }}
        >
          <I name="close" size={22} color={navy} />
        </Pressable>
      </View>
      {count > 0 && (
        <View style={s.wrap}>
          {filters.type !== "Сите" && (
            <Pressable
              style={s.chip}
              onPress={() => setFilters({ ...filters, type: "Сите" })}
            >
              <Text style={s.small}>{filters.type} камата ×</Text>
            </Pressable>
          )}
          {!!filters.banks.length && (
            <Pressable
              style={s.chip}
              onPress={() => setFilters({ ...filters, banks: [] })}
            >
              <Text style={s.small}>Банки ({filters.banks.length}) ×</Text>
            </Pressable>
          )}
        </View>
      )}
      <View
        style={[s.row, { borderTopWidth: 1, borderColor: line, paddingTop: 7 }]}
      >
        <Text style={{ fontSize: 18, color: ink, fontWeight: "700" }}>
          Понуди
        </Text>
        <Pressable
          style={[s.row, { minHeight: 44, gap: 6 }]}
          onPress={() => show("sort")}
        >
          <I name="swap-vertical" size={16} color={navy} />
          <Text style={s.selected}>Подреди</Text>
          {down}
        </Pressable>
      </View>
    </View>
  );
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "white" }}>
      <FlatList
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ padding: 16 }}
        data={rows.slice(0, limit)}
        keyExtractor={(o) => o.id}
        ListHeaderComponent={header}
        renderItem={({ item: o }) => (
          <Card
            offer={o}
            saved={saved.includes(o.id)}
            onOpen={onOpenOffer}
            onSave={() => {
              if (savedIds === undefined) setLocal((a) => toggle(a, o.id));
              onToggleSaved?.(o.id);
            }}
            interest={submitted ? estimate(o, Number(amount), term) : null}
            onInfo={() => {
              setDetail(o);
              show("info");
            }}
          />
        )}
        ListEmptyComponent={
          <Text style={[s.note, { textAlign: "center", marginVertical: 28 }]}>
            {category === 2 && !saved.length
              ? "Немате зачувани депозити."
              : offers === examples
                ? "Примерот содржи денарски депозити на 12 месеци. Проверете ги филтрите."
                : "Нема соодветни понуди."}
          </Text>
        }
        ListFooterComponent={
          <View>
            {rows.length > limit && (
              <Pressable
                style={[s.row, { minHeight: 44, justifyContent: "center" }]}
                onPress={() => setLimit((n) => n + 20)}
              >
                <Text style={s.selected}>Прикажи уште понуди</Text>
                {down}
              </Pressable>
            )}
            {submitted &&
              rows
                .slice(0, limit)
                .some((o) => estimate(o, Number(amount), term) !== null) && (
                <Text style={s.note}>
                  Проценетата камата е бруто-износ, пред даноци и евентуални
                  трошоци.
                </Text>
              )}
          </View>
        }
      />
      <Modal
        visible={panel !== null}
        transparent
        animationType="slide"
        onRequestClose={close}
      >
        <View style={s.overlay}>
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={close}
            accessibilityLabel="Затвори мени"
          />
          <View style={s.sheet}>
            <View style={s.handle} />
            <View style={s.row}>
              <Text style={[s.title, { fontSize: 21, flex: 1 }]}>
                {panel ? titles[panel] : ""}
              </Text>
              {panel === "filters" && (
                <Pressable onPress={() => setDraft(empty())}>
                  <Text style={s.small}>Исчисти</Text>
                </Pressable>
              )}
              <Pressable
                onPress={close}
                accessibilityLabel="Затвори"
                style={{ padding: 10 }}
              >
                <I name="close" size={23} color={ink} />
              </Pressable>
            </View>
            <ScrollView>
              {panel === "category" &&
                cats.map((c, i) =>
                  pick(
                    c,
                    category === i,
                    () => {
                      setCategory(i);
                      setLimit(2);
                      close();
                    },
                    i === 0
                      ? "list-outline"
                      : i === 1
                        ? "pricetag-outline"
                        : "heart-outline",
                  ),
                )}
              {panel === "sort" &&
                sorts.map((c, i) =>
                  pick(c, sort === i, () => {
                    setSort(i);
                    close();
                  }),
                )}
              {panel === "term" &&
                [null, 0, ...new Set(deadlineMonths.filter((n) => n > 0))].map(
                  (n) =>
                    pick(termLabel(n), n === term, () => {
                      setTerm(n);
                      setSubmitted(false);
                      close();
                    }),
                )}
              {panel === "filters" && (
                <>
                  <Text style={s.section}>Тип на каматна стапка</Text>
                  <View style={s.wrap}>
                    {["Сите", "Фиксна", "Варијабилна", "Комбинирана"].map(
                      (t) => (
                        <Pressable
                          key={t}
                          style={[
                            s.control,
                            draft.type === t && {
                              borderColor: navy,
                              backgroundColor: soft,
                            },
                          ]}
                          onPress={() => setDraft({ ...draft, type: t })}
                        >
                          <Text style={s.body}>{t}</Text>
                        </Pressable>
                      ),
                    )}
                  </View>
                  <Text style={s.section}>Финансиска институција</Text>
                  {banks.map((b) =>
                    pick(b, draft.banks.includes(b), () =>
                      setDraft({ ...draft, banks: toggle(draft.banks, b) }),
                    ),
                  )}
                </>
              )}
              {panel === "info" && detail && interest !== null && (
                <>
                  <Text style={s.explain}>
                    Проценката користи проста камата според износот, рокот и
                    номиналната годишна каматна стапка.
                  </Text>
                  <View style={s.summary}>
                    {[
                      [
                        "Износ на депозитот",
                        fmt(Number(amount)) + " " + currency,
                      ],
                      ["Каматна стапка", pct(detail.rate)],
                      ["Рок на депозитот", termLabel(term)],
                      ["Бруто-камата", fmt(interest) + " " + currency],
                      [
                        "Вкупно на крај",
                        fmt(Number(amount) + interest) + " " + currency,
                      ],
                    ].map(([k, v]) => (
                      <View key={k} style={[s.row, { flexWrap: "wrap" }]}>
                        <Text style={s.body}>{k}</Text>
                        <Text style={s.selected}>{v}</Text>
                      </View>
                    ))}
                  </View>
                  <Text style={s.explain}>
                    Без даноци, трошоци и капитализација. Конечниот износ зависи
                    од условите на банката.
                  </Text>
                </>
              )}
            </ScrollView>
            {panel === "filters" &&
              action("Прикажи понуди", () => {
                setFilters(draft);
                setLimit(2);
                close();
              })}
            {panel === "info" && action("Во ред", close)}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
const s = StyleSheet.create({
  flex: { flex: 1, minWidth: 0 },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 10,
  },
  brand: {
    flexDirection: "row",
    gap: 9,
    alignItems: "center",
    borderBottomColor: "#bba66a",
    borderBottomWidth: 1,
    paddingBottom: 13,
  },
  title: { fontSize: 29, fontWeight: "700", letterSpacing: -0.8, color: ink },
  small: { fontSize: 13, fontWeight: "600", color: navy },
  switch: {
    flexDirection: "row",
    backgroundColor: soft,
    padding: 3,
    borderRadius: 10,
    gap: 3,
  },
  unit: {
    paddingHorizontal: 13,
    minHeight: 38,
    borderRadius: 7,
    justifyContent: "center",
  },
  control: {
    minHeight: 48,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: line,
    borderRadius: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 6,
  },
  field: {
    minHeight: 54,
    paddingHorizontal: 10,
    marginTop: 8,
    borderRadius: 11,
    borderWidth: 1,
    borderColor: line,
    backgroundColor: soft,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  label: { fontSize: 14, fontWeight: "600", color: ink },
  value: { fontSize: 18, fontWeight: "600", color: navy },
  selected: { fontSize: 15, fontWeight: "600", color: navy },
  primary: {
    backgroundColor: navy,
    minHeight: 50,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  white: { fontSize: 16, color: "white", fontWeight: "600" },
  clear: {
    width: 48,
    height: 48,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: soft,
  },
  wrap: { flexDirection: "row", flexWrap: "wrap", gap: 7 },
  chip: { padding: 10, borderRadius: 18, backgroundColor: soft },
  note: { fontSize: 12, lineHeight: 18, color: muted },
  overlay: {
    flex: 1,
    backgroundColor: "#10233d55",
    justifyContent: "flex-end",
  },
  sheet: {
    paddingHorizontal: 19,
    paddingTop: 10,
    paddingBottom: 34,
    maxHeight: "85%",
    backgroundColor: "white",
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    gap: 10,
  },
  handle: {
    alignSelf: "center",
    height: 4,
    width: 40,
    borderRadius: 4,
    backgroundColor: "#d7dce2",
  },
  option: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    minHeight: 57,
    borderBottomColor: line,
    borderBottomWidth: 1,
  },
  body: { fontSize: 15, color: ink },
  section: {
    fontSize: 15,
    fontWeight: "600",
    marginTop: 15,
    marginBottom: 10,
    color: ink,
  },
  summary: { padding: 14, borderRadius: 12, backgroundColor: soft, gap: 14 },
  explain: { fontSize: 14, lineHeight: 22, color: muted, marginVertical: 12 },
});
