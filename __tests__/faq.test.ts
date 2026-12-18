import { enabledFeatures, faq } from "@/faq/faqData";
import { normalize, selectFaq, topics } from "@/faq/faqSearch";
import { en } from "@/i18n/en";
import { mk } from "@/i18n/mk";

const label = (topic: keyof typeof mk.faqTopicLabels) =>
  mk.faqTopicLabels[topic];

describe("frequently asked questions", () => {
  it("keeps all 71 questions with unique ids", () => {
    expect(faq).toHaveLength(71);
    expect(new Set(faq.map(({ id }) => id)).size).toBe(71);
  });

  it("gives every official and educational answer a source", () => {
    faq
      .filter(({ origin }) => origin !== "app")
      .forEach(({ id, sources }) => {
        expect(sources.length).toBeGreaterThan(0);
        sources.forEach(({ url }) => expect(url).toMatch(/^https:\/\//));
        expect(id).toBeTruthy();
      });
  });

  it("uses СКТ and never another abbreviation", () => {
    expect(JSON.stringify(faq)).not.toMatch(/СВТ|ГСТ/);
  });

  it("hides only the features the app does not have", () => {
    const shown = selectFaq(faq, "all", "", enabledFeatures, label);
    expect(shown.map(({ id }) => id)).not.toContain("a-24");
    expect(shown.map(({ id }) => id)).not.toContain("a-28");
    expect(shown).toHaveLength(69);
  });

  it("finds answers in Cyrillic, Latin and by either abbreviation", () => {
    const ids = (query: string) =>
      selectFaq(faq, "all", query, enabledFeatures, label).map(({ id }) => id);
    expect(ids("кредитен регистар").length).toBeGreaterThan(0);
    expect(ids("kreditna istorija")).toEqual(ids("кредитна историја"));
    expect(ids("СВТ")).toEqual(ids("СКТ"));
    expect(ids("nepostoeckizbor")).toEqual([]);
    expect(normalize("Ќ Ѓ Џ")).toBe("kj gj dzh");
  });

  it("puts every question in one of the listed topics", () => {
    topics.forEach((topic) => {
      expect(
        selectFaq(faq, topic, "", enabledFeatures, label).length,
      ).toBeGreaterThan(0);
    });
    expect(Object.keys(en.faqTopicLabels).sort()).toEqual([...topics].sort());
  });
});

describe("terms of use", () => {
  it("keeps all 13 sections with secure links and СКТ", () => {
    const { terms } = jest.requireActual<typeof import("@/terms/termsContent")>(
      "@/terms/termsContent",
    );
    expect(terms).toHaveLength(13);
    expect(JSON.stringify(terms)).not.toMatch(/СВТ|ГСТ/);
    terms.forEach(({ links }) =>
      links?.forEach(({ url }) => expect(url).toMatch(/^https:\/\//)),
    );
  });
});
