import type { Choice } from '@/components/ChoiceGroup';

type NamedItem = { name: string; isActive: boolean };

export const toggle = <Value>(current: Value | null, value: Value): Value | null =>
  current === value ? null : value;

export const yesNoChoices: readonly Choice<boolean>[] = [
  { label: 'Да', value: true },
  { label: 'Не', value: false },
];

export function nameChoices(items: readonly NamedItem[] = []): Choice<string>[] {
  return items
    .filter(({ name, isActive }) => isActive && name !== '')
    .map(({ name }) => ({ label: name, value: name }));
}
