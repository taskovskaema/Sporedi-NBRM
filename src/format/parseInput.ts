const MAX_AMOUNT = 1e12;
const MAX_RATE = 100;
const MAX_MONTHS = 600;

function toFinite(text: string): number | null {
  return /^\d+(\.\d+)?$/.test(text) ? Number(text) : null;
}

const withinRange = (value: number | null, minimum: number, maximum: number) =>
  value !== null && value >= minimum && value <= maximum ? value : null;

export function parseAmount(input: string): number | null {
  const compact = input.replace(/\s/g, '');
  const isGrouped = /^\d{1,3}(\.\d{3})+(,\d*)?$/.test(compact);
  const plain = isGrouped ? compact.replace(/\./g, '') : compact;
  const value = toFinite(plain.replace(',', '.').replace(/\.$/, ''));
  return value === 0 ? null : withinRange(value, 0, MAX_AMOUNT);
}

export const toAmountText = (value: number): string => value.toFixed(2).replace('.', ',');

export function parseRate(input: string): number | null {
  const value = toFinite(input.replace(/\s/g, '').replace(',', '.').replace(/\.$/, ''));
  return withinRange(value, 0, MAX_RATE);
}

export function parseMonths(input: string): number | null {
  const compact = input.replace(/\s/g, '');
  return /^\d+$/.test(compact) ? withinRange(Number(compact), 1, MAX_MONTHS) : null;
}
