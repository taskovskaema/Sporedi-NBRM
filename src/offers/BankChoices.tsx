import { ChoiceGroup } from '@/components/ChoiceGroup';
import { useTexts } from '@/i18n/language';

import { useBankDirectory } from './useBankDirectory';

type BankChoicesProps = { selected: readonly string[]; onChange: (banks: string[]) => void };

export function BankChoices({ selected, onChange }: BankChoicesProps) {
  const t = useTexts();
  const { banks } = useBankDirectory();
  return (
    <ChoiceGroup
      title={t.institution}
      hint={t.institutionHint}
      choices={banks
        .filter(({ isActive }) => isActive)
        .map(({ name, shortName }) => ({ label: shortName, value: name }))}
      isSelected={(name) => selected.includes(name)}
      onSelect={(name) =>
        onChange(
          selected.includes(name) ? selected.filter((item) => item !== name) : [...selected, name],
        )
      }
    />
  );
}
