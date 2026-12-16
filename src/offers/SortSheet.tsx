import { BottomSheet } from '@/components/BottomSheet';
import { Button } from '@/components/Button';
import { ChoiceGroup } from '@/components/ChoiceGroup';
import { useTexts, type Texts } from '@/i18n/language';

import type { SortDirection, SortOption, SortState } from './sorting';

type SortSheetProps = {
  visible: boolean;
  options: readonly SortOption[];
  sort: SortState;
  onChange: (sort: SortState) => void;
  onClose: () => void;
};

const directions = (t: Texts): readonly { label: string; value: SortDirection }[] => [
  { label: t.ascending, value: 'asc' },
  { label: t.descending, value: 'desc' },
];

export function SortSheet({ visible, options, sort, onChange, onClose }: SortSheetProps) {
  const t = useTexts();
  return (
    <BottomSheet
      visible={visible}
      title={t.sorting}
      onClose={onClose}
      footer={<Button title={t.apply} onPress={onClose} />}>
      <ChoiceGroup
        title={t.sortBy}
        choices={options.map(({ key, label }) => ({ label, value: key }))}
        isSelected={(key) => key === sort.key}
        onSelect={(key) => onChange({ ...sort, key })}
      />
      <ChoiceGroup
        title={t.order}
        choices={directions(t)}
        isSelected={(direction) => direction === sort.direction}
        onSelect={(direction) => onChange({ ...sort, direction })}
      />
    </BottomSheet>
  );
}
