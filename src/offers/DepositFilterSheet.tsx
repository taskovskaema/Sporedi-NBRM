import { useInterestRateTypes } from '@/api/hooks';
import { ChoiceGroup } from '@/components/ChoiceGroup';
import { useTexts } from '@/i18n/language';

import { BankChoices } from './BankChoices';
import { nameChoices, toggle } from './filterChoices';
import { emptyDepositFilters, type DepositFilters } from './filters';
import { FilterSheet } from './FilterSheet';

type DepositFilterSheetProps = {
  visible: boolean;
  filters: DepositFilters;
  resultCount: number;
  onChange: (filters: DepositFilters) => void;
  onClose: () => void;
};

export function DepositFilterSheet(props: DepositFilterSheetProps) {
  const t = useTexts();
  const { visible, filters, resultCount, onChange, onClose } = props;
  const { data: rateTypes } = useInterestRateTypes();

  return (
    <FilterSheet
      visible={visible}
      resultCount={resultCount}
      onClear={() => onChange(emptyDepositFilters)}
      onClose={onClose}>
      <ChoiceGroup
        title={t.rateType}
        choices={nameChoices(rateTypes)}
        isSelected={(value) => filters.rateType === value}
        onSelect={(value) => onChange({ ...filters, rateType: toggle(filters.rateType, value) })}
      />
      <BankChoices selected={filters.banks} onChange={(banks) => onChange({ ...filters, banks })} />
    </FilterSheet>
  );
}
