import { InputField } from '@/components/InputField';
import { formatNumber } from '@/format/format';
import { useTexts } from '@/i18n/language';

import { cleanDigits } from '../filters';

type AmountFieldProps = {
  label: string;
  digits: string;
  currency: string;
  onChange: (digits: string) => void;
  errorMessage?: string | null;
  accessibilityLabel?: string;
  clearLabel?: string;
};

export function AmountField({
  label,
  digits,
  currency,
  onChange,
  errorMessage,
  accessibilityLabel,
  clearLabel,
}: AmountFieldProps) {
  const t = useTexts();
  return (
    <InputField
      label={label}
      value={digits === '' ? '' : formatNumber(Number(digits), t, 0)}
      onChange={(text) => onChange(cleanDigits(text))}
      inputMode="numeric"
      suffix={currency}
      errorMessage={errorMessage}
      accessibilityLabel={accessibilityLabel}
      onClear={() => onChange('')}
      clearLabel={clearLabel ?? t.clearField(label)}
    />
  );
}
