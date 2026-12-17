import type { ImageSourcePropType } from "react-native";
export type Deposit = {
  id: string;
  bank: string;
  initials: string;
  logo?: ImageSourcePropType;
  currency: string;
  minAmount: number | null;
  months: number | null;
  sight: boolean;
  rate: number | null;
  rateType: string;
  promo: boolean;
  simpleInterest?: boolean;
};
export const examples: Deposit[] = [
  {
    id: "demo-m",
    bank: "М Банка АД Скопје",
    initials: "М",
    minAmount: 60000,
    rate: 3.1,
    promo: true,
  },
  {
    id: "demo-ccb",
    bank: "Централна кооперативна банка АД Скопје",
    initials: "ЦКБ",
    minAmount: 10000,
    rate: 3,
    promo: false,
  },
  {
    id: "demo-uni",
    bank: "УНИ банка АД Скопје",
    initials: "УНИ",
    minAmount: 1000,
    rate: 2.6,
    promo: false,
  },
].map((d) => ({
  ...d,
  currency: "МКД",
  months: 12,
  sight: false,
  rateType: "Фиксна",
  simpleInterest: true,
}));
export const terms = [
  1, 3, 6, 7, 8, 9, 12, 13, 14, 15, 16, 18, 24, 25, 30, 36, 37, 45, 48, 60,
];
export const fmt = (n: number) =>
  n.toLocaleString("de-DE", { maximumFractionDigits: 2 });
export const pct = (n: number | null) =>
  n === null ? "—" : n.toFixed(2).replace(".", ",") + " %";
export const termLabel = (n: number | null) =>
  n === null
    ? "Сите"
    : n === 0
      ? "По видување"
      : n === 1
        ? "1 месец"
        : n + " месеци";
export function estimate(d: Deposit, amount: number, term: number | null) {
  if (
    !d.simpleInterest ||
    d.sight ||
    !term ||
    term !== d.months ||
    d.rate === null ||
    d.rateType !== "Фиксна" ||
    amount <= 0 ||
    !Number.isFinite(amount)
  )
    return null;
  return Math.round((amount * d.rate * term) / 12) / 100;
}
