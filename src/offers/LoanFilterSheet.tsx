import {
  useCurrencies,
  useIncomeTypes,
  useInterestRateTypes,
  useLoanDeadlines,
  useLoanTypes,
} from '@/api/hooks';
import { ChoiceGroup } from '@/components/ChoiceGroup';
import { formatMonths } from '@/format/format';
import { useTexts } from '@/i18n/language';

import { BankChoices } from './BankChoices';
import { nameChoices, toggle, yesNoChoices } from './filterChoices';
import { emptyLoanFilters, type LoanFilters } from './filters';
import { FilterSheet } from './FilterSheet';

type LoanFilterSheetProps = {
  visible: boolean;
  filters: LoanFilters;
  resultCount: number;
  onChange: (filters: LoanFilters) => void;
  onClose: () => void;
};

export function LoanFilterSheet(props: LoanFilterSheetProps) {
  const t = useTexts();
  const { visible, filters, resultCount, onChange, onClose } = props;
  const { data: loanTypes } = useLoanTypes();
  const { data: currencies } = useCurrencies();
  const { data: rateTypes } = useInterestRateTypes();
  const { data: deadlines = [] } = useLoanDeadlines();
  const { data: incomeTypes } = useIncomeTypes();

  return (
    <FilterSheet
      visible={visible}
      resultCount={resultCount}
      onClear={() => onChange(emptyLoanFilters)}
      onClose={onClose}>
      <ChoiceGroup
        title={t.loanType}
        choices={nameChoices(loanTypes)}
        isSelected={(value) => filters.loanType === value}
        onSelect={(value) => onChange({ ...filters, loanType: toggle(filters.loanType, value) })}
      />
      <ChoiceGroup
        title={t.currency}
        choices={nameChoices(currencies)}
        isSelected={(value) => filters.currency === value}
        onSelect={(value) => onChange({ ...filters, currency: toggle(filters.currency, value) })}
      />
      <ChoiceGroup
        title={t.rateType}
        choices={nameChoices(rateTypes)}
        isSelected={(value) => filters.rateType === value}
        onSelect={(value) => onChange({ ...filters, rateType: toggle(filters.rateType, value) })}
      />
      <ChoiceGroup
        title={t.term}
        hint={t.termHint}
        choices={deadlines.map((months) => ({ label: formatMonths(months, t), value: months }))}
        isSelected={(value) => filters.termMonths === value}
        onSelect={(value) =>
          onChange({ ...filters, termMonths: toggle(filters.termMonths, value) })
        }
      />
      <ChoiceGroup
        title={t.incomeSource}
        choices={nameChoices(incomeTypes)}
        isSelected={(value) => filters.incomeSource === value}
        onSelect={(value) =>
          onChange({ ...filters, incomeSource: toggle(filters.incomeSource, value) })
        }
      />
      <ChoiceGroup
        title={t.secured}
        choices={yesNoChoices(t)}
        isSelected={(value) => filters.isSecured === value}
        onSelect={(value) => onChange({ ...filters, isSecured: toggle(filters.isSecured, value) })}
      />
      <BankChoices selected={filters.banks} onChange={(banks) => onChange({ ...filters, banks })} />
    </FilterSheet>
  );
}
