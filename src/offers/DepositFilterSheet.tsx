import { useCurrencies, useDepositDeadlines, useInterestRateTypes } from '@/api/hooks';
import { ChoiceGroup } from '@/components/ChoiceGroup';
import { formatMonths } from '@/format/format';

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

const depositKinds = [
  { label: 'Орочен', value: false },
  { label: 'По видување', value: true },
];

export function DepositFilterSheet(props: DepositFilterSheetProps) {
  const { visible, filters, resultCount, onChange, onClose } = props;
  const { data: currencies } = useCurrencies();
  const { data: rateTypes } = useInterestRateTypes();
  const { data: deadlines = [] } = useDepositDeadlines();
  const terms = deadlines.filter((months) => months > 0);

  return (
    <FilterSheet
      visible={visible}
      resultCount={resultCount}
      onClear={() => onChange(emptyDepositFilters)}
      onClose={onClose}>
      <ChoiceGroup
        title="Валута"
        choices={nameChoices(currencies)}
        isSelected={(value) => filters.currency === value}
        onSelect={(value) => onChange({ ...filters, currency: toggle(filters.currency, value) })}
      />
      <ChoiceGroup
        title="Вид на депозит"
        choices={depositKinds}
        isSelected={(value) => filters.isSightDeposit === value}
        onSelect={(value) =>
          onChange({
            ...filters,
            isSightDeposit: toggle(filters.isSightDeposit, value),
            termMonths: value ? null : filters.termMonths,
          })
        }
      />
      <ChoiceGroup
        title="Рок"
        choices={terms.map((months) => ({ label: formatMonths(months), value: months }))}
        isSelected={(value) => filters.termMonths === value}
        onSelect={(value) =>
          onChange({
            ...filters,
            termMonths: toggle(filters.termMonths, value),
            isSightDeposit: filters.isSightDeposit === true ? null : filters.isSightDeposit,
          })
        }
      />
      <ChoiceGroup
        title="Тип на каматна стапка"
        choices={nameChoices(rateTypes)}
        isSelected={(value) => filters.rateType === value}
        onSelect={(value) => onChange({ ...filters, rateType: toggle(filters.rateType, value) })}
      />
      <BankChoices selected={filters.banks} onChange={(banks) => onChange({ ...filters, banks })} />
    </FilterSheet>
  );
}
