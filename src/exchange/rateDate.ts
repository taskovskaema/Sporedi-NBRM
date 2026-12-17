const pad = (value: number) => String(value).padStart(2, '0');

export const startOfDay = (date: Date): Date =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate());

export const isSameDay = (first: Date, second: Date): boolean =>
  startOfDay(first).getTime() === startOfDay(second).getTime();

export const isFutureDate = (date: Date, today: Date = new Date()): boolean =>
  startOfDay(date).getTime() > startOfDay(today).getTime();

export function chooseRateDate(picked: Date, today: Date = new Date()): Date | null {
  return isFutureDate(picked, today) || isSameDay(picked, today) ? null : startOfDay(picked);
}

export const rateDateOf = (chosen: Date | null, today: Date = new Date()): Date =>
  chosen ?? startOfDay(today);

export const toQueryDate = (date: Date): string =>
  `${pad(date.getDate())}.${pad(date.getMonth() + 1)}.${date.getFullYear()}`;

export const toDisplayDate = toQueryDate;

export const toDateKey = (date: Date): string =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

export const isListFor = (listDate: string, date: Date): boolean =>
  listDate.startsWith(toDateKey(date));
