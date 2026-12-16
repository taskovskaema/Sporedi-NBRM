export type Bank = {
  id: number;
  name: string;
  shortName: string;
  websiteUrl: string | null;
  depositsUrl: string | null;
  loansUrl: string | null;
  isActive: boolean;
};

export type Currency = { id: number; name: string; iso: string; isActive: boolean };

export type LookupItem = { id: number; name: string; isActive: boolean };

export type Loan = {
  kind: 'loan';
  id: number;
  bankName: string | null;
  incomeSource: string | null;
  rateType: string | null;
  hasCurrencyClause: boolean | null;
  loanType: string | null;
  isSecured: boolean | null;
  currency: string | null;
  maxAmount: number | null;
  maxTermMonths: number | null;
  nominalRate: number | null;
  totalCostRate: number | null;
  details: string | null;
  url: string | null;
  timestamp: string | null;
};

export type Deposit = {
  kind: 'deposit';
  id: number;
  bankName: string | null;
  rateType: string | null;
  currency: string | null;
  minAmount: number | null;
  termMonths: number | null;
  isSightDeposit: boolean;
  nominalRate: number | null;
  details: string | null;
  url: string | null;
  timestamp: string | null;
};

export type Offer = Loan | Deposit;

export type OfferFilter = Readonly<Record<string, string | number | boolean | null>>;
