import { useIncomeTypes, useInterestRateTypes } from '@/api/hooks';
import { ChoiceGroup } from '@/components/ChoiceGroup';
import { NumberField } from '@/components/NumberField';
import { useTexts } from '@/i18n/language';

import { BankChoices } from './BankChoices';
import { nameChoices, toggle, yesNoChoices } from './filterChoices';
import { emptyLoanFilters, loanFilterTerm, type LoanFilters } from './filters';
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
  const { data: rateTypes } = useInterestRateTypes();
  const { data: incomeTypes } = useIncomeTypes();

  return (
    <FilterSheet
      visible={visible}
      resultCount={resultCount}
      onClear={() => onChange(emptyLoanFilters)}
      onClose={onClose}>
      <NumberField
        label={t.loanTermFilter}
        value={filters.termText}
        onChange={(termText) => onChange({ ...filters, termText: termText.replace(/\D/g, '').slice(0, 3) })}
        isValid={loanFilterTerm(filters) !== null}
        errorMessage={t.enterValidTerm}
        suffix={t.monthsUnit}
        integer
      />
      <ChoiceGroup
        title={t.rateType}
        choices={nameChoices(rateTypes)}
        isSelected={(value) => filters.rateType === value}
        onSelect={(value) => onChange({ ...filters, rateType: toggle(filters.rateType, value) })}
      />
      <BankChoices selected={filters.banks} onChange={(banks) => onChange({ ...filters, banks })} />
      <ChoiceGroup
        title={t.incomeSource}
        choices={nameChoices(incomeTypes)}
        isSelected={(value) => filters.incomeSource === value}
        onSelect={(value) => onChange({ ...filters, incomeSource: toggle(filters.incomeSource, value) })}
      />
      <ChoiceGroup
        title={t.secured}
        choices={yesNoChoices(t)}
        isSelected={(value) => filters.isSecured === value}
        onSelect={(value) => onChange({ ...filters, isSecured: toggle(filters.isSecured, value) })}
      />
      <ChoiceGroup
        title={t.currencyClause}
        choices={yesNoChoices(t)}
        isSelected={(value) => filters.hasCurrencyClause === value}
        onSelect={(value) =>
          onChange({ ...filters, hasCurrencyClause: toggle(filters.hasCurrencyClause, value) })
        }
      />
    </FilterSheet>
  );
}
