import { useCurrencies, useDepositDeadlines, useInterestRateTypes } from '@/api/hooks';
import { ChoiceGroup } from '@/components/ChoiceGroup';
import { formatMonths } from '@/format/format';
import { useTexts, type Texts } from '@/i18n/language';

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

const depositKinds = (t: Texts) => [
  { label: t.termDepositShort, value: false },
  { label: t.sightDepositShort, value: true },
];

export function DepositFilterSheet(props: DepositFilterSheetProps) {
  const t = useTexts();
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
        title={t.currency}
        choices={nameChoices(currencies)}
        isSelected={(value) => filters.currency === value}
        onSelect={(value) => onChange({ ...filters, currency: toggle(filters.currency, value) })}
      />
      <ChoiceGroup
        title={t.depositKind}
        choices={depositKinds(t)}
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
        title={t.term}
        choices={terms.map((months) => ({ label: formatMonths(months, t), value: months }))}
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
        title={t.rateType}
        choices={nameChoices(rateTypes)}
        isSelected={(value) => filters.rateType === value}
        onSelect={(value) => onChange({ ...filters, rateType: toggle(filters.rateType, value) })}
      />
      <BankChoices selected={filters.banks} onChange={(banks) => onChange({ ...filters, banks })} />
    </FilterSheet>
  );
}
