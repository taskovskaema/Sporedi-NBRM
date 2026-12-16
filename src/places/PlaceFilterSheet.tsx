import { BottomSheet } from '@/components/BottomSheet';
import { Button } from '@/components/Button';
import { ChoiceGroup } from '@/components/ChoiceGroup';
import { toggle } from '@/offers/filterChoices';

import { emptyPlaceFilters, type PlaceFilters } from './directory';
import type { PlaceKind } from './types';

type PlaceFilterSheetProps = {
  visible: boolean;
  filters: PlaceFilters;
  bankNames: readonly string[];
  resultCount: number;
  onChange: (filters: PlaceFilters) => void;
  onClose: () => void;
};

const kindChoices: readonly { label: string; value: PlaceKind }[] = [
  { label: 'Банкомати', value: 'atm' },
  { label: 'Банки и филијали', value: 'bank' },
];

export function PlaceFilterSheet(props: PlaceFilterSheetProps) {
  const { visible, filters, bankNames, resultCount, onChange, onClose } = props;

  const toggleBank = (name: string) =>
    onChange({
      ...filters,
      banks: filters.banks.includes(name)
        ? filters.banks.filter((bank) => bank !== name)
        : [...filters.banks, name],
    });

  return (
    <BottomSheet
      visible={visible}
      title="Филтри"
      onClose={onClose}
      footer={
        <>
          <Button title="Исчисти" variant="secondary" onPress={() => onChange(emptyPlaceFilters)} />
          <Button title={`Прикажи (${resultCount})`} onPress={onClose} />
        </>
      }>
      <ChoiceGroup
        title="Вид"
        choices={kindChoices}
        isSelected={(kind) => kind === filters.kind}
        onSelect={(kind) => onChange({ ...filters, kind: toggle(filters.kind, kind) })}
      />
      <ChoiceGroup
        title="Банка"
        choices={bankNames.map((name) => ({ label: name, value: name }))}
        isSelected={(name) => filters.banks.includes(name)}
        onSelect={toggleBank}
      />
    </BottomSheet>
  );
}
