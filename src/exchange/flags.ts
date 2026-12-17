const currencyCountries: Readonly<Record<string, string>> = {
  MKD: 'MK',
  EUR: 'EU',
  USD: 'US',
  GBP: 'GB',
  CHF: 'CH',
  SEK: 'SE',
  NOK: 'NO',
  JPY: 'JP',
  DKK: 'DK',
  CAD: 'CA',
  AUD: 'AU',
  BGN: 'BG',
  CZK: 'CZ',
  HUF: 'HU',
  PLN: 'PL',
  RON: 'RO',
  TRY: 'TR',
  RUB: 'RU',
  BRL: 'BR',
  CNY: 'CN',
  HKD: 'HK',
  IDR: 'ID',
  ILS: 'IL',
  INR: 'IN',
  KRW: 'KR',
  MXN: 'MX',
  MYR: 'MY',
  NZD: 'NZ',
  PHP: 'PH',
  SGD: 'SG',
  THB: 'TH',
  ZAR: 'ZA',
  RSD: 'RS',
  HRK: 'HR',
  SIT: 'SI',
  KWD: 'KW',
  DEM: 'DE',
  FRF: 'FR',
  ITL: 'IT',
  ESP: 'ES',
  PTE: 'PT',
  NLG: 'NL',
  BEF: 'BE',
  ATS: 'AT',
  IEP: 'IE',
  GRD: 'GR',
  FIM: 'FI',
};

const REGIONAL_INDICATOR_A = 0x1f1e6;
const LETTER_A = 'A'.charCodeAt(0);

export function flagOf(currencyCode: string): string | null {
  const country = currencyCountries[currencyCode];
  if (country === undefined) {
    return null;
  }
  return String.fromCodePoint(
    ...[...country].map((letter) => REGIONAL_INDICATOR_A + letter.charCodeAt(0) - LETTER_A),
  );
}
