// Inputs are whole currency units and months. Interest is an annual percentage.
export type Input = { amount: number | null; months: number | null };
export type Limits = {
  nominalRate: number | null;
  maxAmount: number | null;
  maxTermMonths: number | null;
};
export const blank = (): Input => ({ amount: null, months: null });
export const money = (n: number) =>
  n.toLocaleString("de-DE", { maximumFractionDigits: 2 });
export const percent = (n: number | null) =>
  n === null || !Number.isFinite(n)
    ? "—"
    : n.toFixed(2).replace(".", ",") + " %";
export const unit = (s: string) =>
  s === "EUR" ? "ЕУР" : s === "MKD" ? "МКД" : s;
export function validate(d: Limits, { amount: a, months: n }: Input) {
  if (a !== null && (!Number.isSafeInteger(a) || a <= 0))
    return "Внесете позитивен цел износ.";
  if (n !== null && (!Number.isSafeInteger(n) || n <= 0))
    return "Внесете позитивен број месеци.";
  if (a !== null && d.maxAmount !== null && a > d.maxAmount)
    return "Износот го надминува максимумот на понудата.";
  if (n !== null && d.maxTermMonths !== null && n > d.maxTermMonths)
    return "Рокот го надминува максимумот на понудата.";
  if (
    d.nominalRate === null ||
    !Number.isFinite(d.nominalRate) ||
    d.nominalRate < 0
  )
    return "Нема достапна номинална стапка за пресметка.";
  return null;
}
export function installment(d: Limits, input: Input) {
  const { amount: a, months: n } = input;
  if (a === null || n === null || d.nominalRate === null || validate(d, input))
    return null;
  const r = d.nominalRate / 1200;
  const v = r === 0 ? a / n : (a * r) / -Math.expm1(-n * Math.log1p(r));
  return Number.isFinite(v) ? v : null;
}
export type Session = { offerId: string; currency: string; input: Input };
export function applyResult(current: Session, result: Session, d: Limits) {
  if (
    result.offerId !== current.offerId ||
    result.currency !== current.currency ||
    installment(d, result.input) === null
  )
    return current;
  return { ...current, input: { ...result.input } };
}
