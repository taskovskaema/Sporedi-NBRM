import { InputField } from './InputField';

type NumberFieldProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  isValid: boolean;
  errorMessage: string;
  suffix?: string;
  integer?: boolean;
  accessibilityLabel?: string;
};

export function NumberField({
  isValid,
  errorMessage,
  integer = false,
  ...field
}: NumberFieldProps) {
  const showError = field.value.trim() !== '' && !isValid;
  return (
    <InputField
      {...field}
      inputMode={integer ? 'numeric' : 'decimal'}
      errorMessage={showError ? errorMessage : null}
    />
  );
}
