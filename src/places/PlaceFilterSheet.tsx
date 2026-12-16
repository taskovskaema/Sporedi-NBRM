import { BottomSheet } from '@/components/BottomSheet';
import { Button } from '@/components/Button';
import { ChoiceGroup } from '@/components/ChoiceGroup';
import { useTexts } from '@/i18n/language';
import { toggle } from '@/offers/filterChoices';

import { emptyPlaceFilters, OTHER_BANK, type PlaceFilters } from './directory';
import type { PlaceKind } from './types';

type PlaceFilterSheetProps = {
  visible: boolean;
  filters: PlaceFilters;
  bankNames: readonly string[];
  resultCount: number;
  onChange: (filters: PlaceFilters) => void;
  onClose: () => void;
};

const kinds: readonly PlaceKind[] = ['atm', 'bank'];

export function PlaceFilterSheet(props: PlaceFilterSheetProps) {
  const t = useTexts();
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
      title={t.filters}
      onClose={onClose}
      footer={
        <>
          <Button title={t.clear} variant="secondary" onPress={() => onChange(emptyPlaceFilters)} />
          <Button title={t.show(resultCount)} onPress={onClose} />
        </>
      }>
      <ChoiceGroup
        title={t.kind}
        choices={kinds.map((kind) => ({ label: t.placeKindsPlural[kind], value: kind }))}
        isSelected={(kind) => kind === filters.kind}
        onSelect={(kind) => onChange({ ...filters, kind: toggle(filters.kind, kind) })}
      />
      <ChoiceGroup
        title={t.bank}
        choices={bankNames.map((name) => ({
          label: name === OTHER_BANK ? t.otherBank : name,
          value: name,
        }))}
        isSelected={(name) => filters.banks.includes(name)}
        onSelect={toggleBank}
      />
    </BottomSheet>
  );
}
