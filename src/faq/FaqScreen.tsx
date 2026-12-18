import { useMemo, useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from "react-native";

import { AppIcon } from "@/components/AppIcon";
import { AppText } from "@/components/AppText";
import { useLanguage, useTexts } from "@/i18n/language";
import { openLink } from "@/navigation/openLink";
import { colors, fonts, minTouchSize } from "@/theme";

import { enabledFeatures, faq } from "./faqData";
import {
  selectFaq,
  topics,
  type DisplayTopic,
  type FaqFilter,
} from "./faqSearch";

const CONTACT_URL = "https://www.nbrm.mk/kontakt1.nspx";
const MUTED = "#4A5876";
const LINE = "#DCE3ED";
const quickTabs: readonly FaqFilter[] = ["all", "loans", "deposits"];

export function FaqScreen() {
  const t = useTexts();
  const language = useLanguage();
  const [filter, setFilter] = useState<FaqFilter>("all");
  const [query, setQuery] = useState("");
  const [topicMenu, setTopicMenu] = useState(false);
  const [expanded, setExpanded] = useState<ReadonlySet<string>>(
    () => new Set(),
  );

  const topicLabel = (topic: DisplayTopic) => t.faqTopicLabels[topic];
  const filterLabel = (value: FaqFilter) =>
    value === "all" ? t.faqAll : topicLabel(value);
  const entries = useMemo(
    () =>
      selectFaq(
        faq,
        filter,
        query,
        enabledFeatures,
        (topic) => t.faqTopicLabels[topic],
      ),
    [filter, query, t],
  );
  const isSearch = query.trim() !== "";
  const allOpen =
    entries.length > 0 && entries.every(({ id }) => expanded.has(id));
  const topicChosen = !isSearch && !quickTabs.includes(filter);
  const heading = isSearch
    ? t.faqSearchResults
    : filter === "all"
      ? t.faqAllQuestions
      : topicLabel(filter);

  const choose = (next: FaqFilter) => {
    setFilter(next);
    setQuery("");
    setExpanded(new Set());
    setTopicMenu(false);
  };
  const search = (value: string) => {
    setQuery(value);
    setFilter("all");
    setExpanded(new Set());
    setTopicMenu(false);
  };
  const toggle = (id: string) =>
    setExpanded((previous) => {
      const next = new Set(previous);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  const toggleAll = () =>
    setExpanded(allOpen ? new Set() : new Set(entries.map(({ id }) => id)));

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.scroll}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
    >
      <View style={styles.header}>
        <AppText accessibilityRole="header" style={styles.title}>
          {t.faqTitle}
        </AppText>
        {language !== "mk" ? (
          <AppText variant="label" style={styles.muted}>
            {t.faqContentLanguage}
          </AppText>
        ) : null}
        <View style={styles.searchBox}>
          <AppIcon name="search" size={22} color={colors.navy} />
          <TextInput
            accessibilityLabel={t.faqSearch}
            placeholder={t.faqSearch}
            placeholderTextColor={MUTED}
            style={styles.input}
            value={query}
            onChangeText={search}
            returnKeyType="search"
            autoCorrect={false}
          />
          {query ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t.faqClearSearch}
              onPress={() => search("")}
              style={styles.clear}
            >
              <AppIcon name="close" size={22} color={colors.navy} />
            </Pressable>
          ) : null}
        </View>
      </View>

      <View accessibilityLabel={t.faqCategories} style={styles.tabs}>
        {quickTabs.map((tab) => {
          const selected = !isSearch && filter === tab;
          return (
            <Pressable
              key={tab}
              accessibilityRole="tab"
              accessibilityState={{ selected }}
              onPress={() => choose(tab)}
              style={[styles.tab, selected && styles.selectedTab]}
            >
              <AppText
                style={[styles.tabText, selected && styles.selectedText]}
              >
                {filterLabel(tab)}
              </AppText>
            </Pressable>
          );
        })}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t.faqAllTopics}
          accessibilityState={{ expanded: topicMenu, selected: topicChosen }}
          onPress={() => setTopicMenu((open) => !open)}
          style={[styles.tab, styles.more, topicChosen && styles.selectedTab]}
        >
          <AppText style={[styles.tabText, topicChosen && styles.selectedText]}>
            {t.faqTopics}
          </AppText>
          <AppIcon
            name={topicMenu ? "chevronUp" : "chevronDown"}
            size={16}
            color={colors.navy}
          />
        </Pressable>
      </View>

      {topicMenu ? (
        <View style={styles.topicMenu}>
          {(["all", ...topics] as const).map((topic) => {
            const selected = topic === filter && !isSearch;
            return (
              <Pressable
                key={topic}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                onPress={() => choose(topic)}
                style={[styles.topicRow, selected && styles.topicSelected]}
              >
                <AppText style={styles.topicText}>
                  {topic === "all" ? t.faqAllTopics : topicLabel(topic)}
                </AppText>
                {selected ? (
                  <AppIcon name="checkmark" size={21} color={colors.navy} />
                ) : null}
              </Pressable>
            );
          })}
        </View>
      ) : null}

      <View style={styles.main}>
        <View style={styles.sectionHead}>
          <View style={styles.headingBody}>
            <AppText
              accessibilityRole="header"
              accessibilityLiveRegion="polite"
              style={styles.heading}
            >
              {heading}
            </AppText>
            <AppText variant="label" style={styles.muted}>
              {t.faqCount(entries.length)}
            </AppText>
          </View>
          {entries.length > 0 ? (
            <Pressable
              accessibilityRole="button"
              onPress={toggleAll}
              style={styles.expandAll}
            >
              <AppText style={styles.expandText}>
                {allOpen ? t.faqCloseAll : t.faqOpenAll}
              </AppText>
            </Pressable>
          ) : null}
        </View>
        {entries.length === 0 ? (
          <AppText accessibilityLiveRegion="polite" style={styles.empty}>
            {t.faqEmpty}
          </AppText>
        ) : null}
        {entries.map((item) => {
          const open = expanded.has(item.id);
          return (
            <View key={item.id} style={[styles.item, open && styles.itemOpen]}>
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ expanded: open }}
                accessibilityLabel={item.q}
                onPress={() => toggle(item.id)}
                style={styles.question}
              >
                <AppText style={styles.questionText}>{item.q}</AppText>
                <AppIcon
                  name={open ? "chevronUp" : "chevronDown"}
                  size={20}
                  color={colors.navy}
                />
              </Pressable>
              {open ? (
                <View style={styles.answer}>
                  <AppText style={styles.answerText}>{item.a}</AppText>
                  {item.sources.map((source, index) => (
                    <Pressable
                      key={`${source.url}-${index}`}
                      accessibilityRole="link"
                      onPress={() => openLink(source.url)}
                      style={styles.source}
                    >
                      <AppText style={styles.sourceText}>
                        {source.label}
                      </AppText>
                      <AppIcon name="openArrow" size={17} color={colors.navy} />
                    </Pressable>
                  ))}
                  {item.origin === "app" ? (
                    <AppText
                      variant="caption"
                      style={[styles.muted, styles.attribution]}
                    >
                      {t.faqAppGuide}
                    </AppText>
                  ) : null}
                </View>
              ) : null}
            </View>
          );
        })}
        <View style={styles.help}>
          <AppText style={styles.helpTitle}>{t.faqMoreHelp}</AppText>
          <Pressable
            accessibilityRole="link"
            onPress={() => openLink(CONTACT_URL)}
            style={styles.helpLink}
          >
            <AppText style={styles.sourceText}>{t.faqContact}</AppText>
            <AppIcon name="openArrow" size={17} color={colors.navy} />
          </Pressable>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.white },
  scroll: { paddingBottom: 28 },
  header: { paddingHorizontal: 22, paddingTop: 16, paddingBottom: 16, gap: 8 },
  title: {
    fontFamily: fonts.bold,
    fontSize: 26,
    lineHeight: 33,
    color: colors.navyDeep,
    marginBottom: 12,
  },
  muted: { color: MUTED },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    minHeight: 52,
    paddingLeft: 12,
    borderRadius: 8,
    backgroundColor: colors.bgLight,
  },
  input: {
    flex: 1,
    minWidth: 0,
    minHeight: 52,
    paddingVertical: 12,
    paddingRight: 12,
    fontFamily: fonts.regular,
    fontSize: 16,
    color: colors.navyDeep,
  },
  clear: {
    width: minTouchSize,
    minHeight: minTouchSize,
    alignItems: "center",
    justifyContent: "center",
  },
  tabs: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: 17,
    borderBottomWidth: 1,
    borderBottomColor: LINE,
  },
  tab: {
    flexGrow: 1,
    flexShrink: 0,
    minWidth: 59,
    minHeight: 48,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 8,
    paddingVertical: 12,
    borderBottomWidth: 3,
    borderBottomColor: "transparent",
  },
  selectedTab: { borderBottomColor: colors.gold },
  tabText: {
    fontFamily: fonts.medium,
    fontSize: 14,
    color: MUTED,
    textAlign: "center",
  },
  selectedText: { fontFamily: fonts.bold, color: colors.navyDeep },
  more: { flexDirection: "row", gap: 5 },
  topicMenu: {
    marginHorizontal: 22,
    marginTop: 12,
    borderWidth: 1,
    borderColor: LINE,
    borderRadius: 8,
    overflow: "hidden",
  },
  topicRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    minHeight: 48,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: LINE,
  },
  topicSelected: { backgroundColor: colors.bgLight },
  topicText: { flex: 1, fontSize: 16, lineHeight: 23, color: colors.navyDeep },
  main: { paddingHorizontal: 22, paddingTop: 19 },
  sectionHead: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    marginBottom: 4,
  },
  headingBody: { flexGrow: 1, flexShrink: 1, minWidth: 130, gap: 4 },
  heading: {
    fontFamily: fonts.semiBold,
    fontSize: 19,
    lineHeight: 25,
    color: colors.navyDeep,
  },
  expandAll: {
    minHeight: minTouchSize,
    justifyContent: "center",
    paddingLeft: 5,
  },
  expandText: { fontFamily: fonts.semiBold, fontSize: 13, color: colors.navy },
  item: { borderBottomWidth: 1, borderBottomColor: LINE },
  itemOpen: { borderBottomColor: colors.gold },
  question: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    minHeight: 64,
    paddingVertical: 14,
  },
  questionText: {
    flex: 1,
    fontFamily: fonts.medium,
    fontSize: 16,
    lineHeight: 24,
    color: colors.navyDeep,
  },
  answer: {
    padding: 14,
    marginBottom: 15,
    borderRadius: 6,
    backgroundColor: colors.bgLight,
  },
  answerText: { fontSize: 15, lineHeight: 24, color: MUTED },
  source: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    minHeight: minTouchSize,
    paddingTop: 9,
    paddingBottom: 4,
  },
  sourceText: {
    flex: 1,
    fontFamily: fonts.medium,
    fontSize: 14,
    lineHeight: 21,
    color: colors.navy,
    textDecorationLine: "underline",
  },
  attribution: { marginTop: 11 },
  empty: { paddingVertical: 16, fontSize: 15, lineHeight: 23, color: MUTED },
  help: {
    marginTop: 28,
    paddingLeft: 13,
    borderLeftWidth: 2,
    borderLeftColor: colors.gold,
  },
  helpTitle: {
    fontFamily: fonts.semiBold,
    fontSize: 16,
    lineHeight: 23,
    color: colors.navyDeep,
  },
  helpLink: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    minHeight: minTouchSize,
  },
});
