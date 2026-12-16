export type ExchangeRate = {
  code: string;
  name: string | null;
  country: string | null;
  units: number;
  middleRate: number;
};

export type ExchangeRateList = {
  date: string;
  number: number | null;
  rates: ExchangeRate[];
};
