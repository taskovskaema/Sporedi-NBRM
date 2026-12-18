import type { Faq, Feature, Topic } from "./faqData";

export type DisplayTopic = Topic | "compare";
export type FaqFilter = DisplayTopic | "all";

export const topics: readonly DisplayTopic[] = [
  "loans",
  "deposits",
  "compare",
  "cards",
  "register",
  "economy",
  "app",
];

const comparisonIds = new Set([
  "sp-1",
  "sp-2",
  "sp-3",
  "sp-4",
  "sp-5",
  "sp-6",
  "sp-7",
  "a-3",
  "a-4",
  "a-5",
]);

export const displayTopic = (item: Faq): DisplayTopic =>
  comparisonIds.has(item.id) ? "compare" : item.topic;

const cyrillic = "абвгдѓежзѕијклљмнњопрстќуфхцчџш";
const latin = [
  "a",
  "b",
  "v",
  "g",
  "d",
  "gj",
  "e",
  "zh",
  "z",
  "dz",
  "i",
  "j",
  "k",
  "l",
  "lj",
  "m",
  "n",
  "nj",
  "o",
  "p",
  "r",
  "s",
  "t",
  "kj",
  "u",
  "f",
  "h",
  "c",
  "ch",
  "dzh",
  "sh",
];

export function normalize(value: string): string {
  return value
    .toLowerCase()
    .replace(
      /[а-шѓѕјљњќџ]/g,
      (letter) => latin[cyrillic.indexOf(letter)] ?? letter,
    )
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/svt/g, "skt")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

export function selectFaq(
  all: readonly Faq[],
  filter: FaqFilter,
  query: string,
  enabled: Readonly<Partial<Record<Feature, boolean>>>,
  topicLabel: (topic: DisplayTopic) => string,
): Faq[] {
  const words = normalize(query).split(/\s+/).filter(Boolean);
  const result = all.filter((item) => {
    if (item.feature && enabled[item.feature] !== true) {
      return false;
    }
    if (words.length > 0) {
      const searchable = normalize(
        `${item.q} ${item.a} ${topicLabel(displayTopic(item))}`,
      );
      return words.every((word) => searchable.includes(word));
    }
    return filter === "all" || displayTopic(item) === filter;
  });
  if (filter === "all" && words.length === 0) {
    return [...result].sort(
      (a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)),
    );
  }
  return result;
}
