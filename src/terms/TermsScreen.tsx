import { Pressable, ScrollView, StyleSheet, View } from "react-native";

import { AppIcon } from "@/components/AppIcon";
import { AppText } from "@/components/AppText";
import { useLanguage, useTexts } from "@/i18n/language";
import { openLink } from "@/navigation/openLink";
import { colors, fonts, minTouchSize } from "@/theme";

import { terms, termsMeta, type TermsSource } from "./termsContent";

const MUTED = "#4A5876";
const LINE = "#DCE3ED";

function SourceLink({ source }: { source: TermsSource }) {
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={source.label}
      onPress={() => openLink(source.url)}
      style={styles.link}
    >
      <AppText style={styles.linkText}>{source.label}</AppText>
      <AppIcon name="openArrow" size={17} color={colors.navy} />
    </Pressable>
  );
}

export function TermsScreen() {
  const t = useTexts();
  const language = useLanguage();
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.scroll}>
      <View style={styles.header}>
        <AppText style={styles.eyebrow}>{t.termsLegal}</AppText>
        <AppText accessibilityRole="header" style={styles.title}>
          {termsMeta.title}
        </AppText>
        <AppText style={styles.meta}>
          {t.termsStatus(termsMeta.status, termsMeta.revision)}
        </AppText>
        {language !== "mk" ? (
          <AppText style={styles.meta}>{t.termsContentLanguage}</AppText>
        ) : null}
      </View>
      <View style={styles.main}>
        <View style={styles.notice}>
          <AppIcon name="info" size={23} color={colors.navy} />
          <AppText style={styles.noticeText}>{termsMeta.summary}</AppText>
        </View>
        {terms.map((section, index) => (
          <View key={section.id} style={styles.section}>
            <AppText accessibilityRole="header" style={styles.heading}>
              {`${index + 1}. ${section.title}`}
            </AppText>
            {section.paragraphs.map((paragraph, paragraphIndex) => (
              <AppText
                key={paragraphIndex}
                style={[
                  styles.body,
                  paragraphIndex > 0 && styles.nextParagraph,
                ]}
              >
                {paragraph}
              </AppText>
            ))}
            {section.links?.map((link) => (
              <SourceLink key={link.url + link.label} source={link} />
            ))}
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.white },
  scroll: { paddingBottom: 26 },
  header: {
    paddingHorizontal: 22,
    paddingTop: 17,
    paddingBottom: 18,
    borderBottomWidth: 1,
    borderBottomColor: LINE,
  },
  eyebrow: { fontSize: 13, color: MUTED, marginBottom: 8 },
  title: {
    fontFamily: fonts.bold,
    fontSize: 27,
    lineHeight: 35,
    color: colors.navyDeep,
    marginBottom: 8,
  },
  meta: { fontSize: 13, lineHeight: 19, color: MUTED },
  main: { paddingHorizontal: 22, paddingTop: 20 },
  notice: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    padding: 14,
    borderLeftWidth: 3,
    borderLeftColor: colors.gold,
    borderRadius: 5,
    backgroundColor: colors.bgLight,
  },
  noticeText: {
    flex: 1,
    fontFamily: fonts.semiBold,
    fontSize: 16,
    lineHeight: 24,
    color: colors.navyDeep,
  },
  section: {
    paddingVertical: 20,
    borderBottomWidth: 1,
    borderBottomColor: LINE,
  },
  heading: {
    fontFamily: fonts.bold,
    fontSize: 17,
    lineHeight: 24,
    color: colors.navyDeep,
    marginBottom: 10,
  },
  body: { fontSize: 15, lineHeight: 24, color: MUTED },
  nextParagraph: { marginTop: 10 },
  link: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    minHeight: minTouchSize,
    paddingTop: 9,
    paddingBottom: 5,
  },
  linkText: {
    flex: 1,
    fontFamily: fonts.medium,
    fontSize: 14,
    lineHeight: 21,
    color: colors.navy,
    textDecorationLine: "underline",
  },
});
