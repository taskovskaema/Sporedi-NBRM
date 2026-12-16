import { BottomSheet } from '@/components/BottomSheet';
import { Button } from '@/components/Button';
import { ChoiceGroup } from '@/components/ChoiceGroup';

import type { SortDirection, SortOption, SortState } from './sorting';

type SortSheetProps = {
  visible: boolean;
  options: readonly SortOption[];
  sort: SortState;
  onChange: (sort: SortState) => void;
  onClose: () => void;
};

const directions: readonly { label: string; value: SortDirection }[] = [
  { label: 'Растечки', value: 'asc' },
  { label: 'Опаѓачки', value: 'desc' },
];

export function SortSheet({ visible, options, sort, onChange, onClose }: SortSheetProps) {
  return (
    <BottomSheet
      visible={visible}
      title="Подредување"
      onClose={onClose}
      footer={<Button title="Примени" onPress={onClose} />}>
      <ChoiceGroup
        title="Подреди според"
        choices={options.map(({ key, label }) => ({ label, value: key }))}
        isSelected={(key) => key === sort.key}
        onSelect={(key) => onChange({ ...sort, key })}
      />
      <ChoiceGroup
        title="Редослед"
        choices={directions}
        isSelected={(direction) => direction === sort.direction}
        onSelect={(direction) => onChange({ ...sort, direction })}
      />
    </BottomSheet>
  );
}
