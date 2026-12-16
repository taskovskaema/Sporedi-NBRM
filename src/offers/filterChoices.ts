import type { Choice } from '@/components/ChoiceGroup';
import type { Texts } from '@/i18n/language';

type NamedItem = { name: string; isActive: boolean };

export const toggle = <Value>(current: Value | null, value: Value): Value | null =>
  current === value ? null : value;

export const yesNoChoices = (t: Texts): readonly Choice<boolean>[] => [
  { label: t.yes, value: true },
  { label: t.no, value: false },
];

export function nameChoices(items: readonly NamedItem[] = []): Choice<string>[] {
  return items
    .filter(({ name, isActive }) => isActive && name !== '')
    .map(({ name }) => ({ label: name, value: name }));
}
