import { useState } from 'react';

import { useLoans } from '@/api/hooks';
import { useTexts } from '@/i18n/language';
import { countActiveFilters, emptyLoanFilters, filterLoans } from '@/offers/filters';
import { LoanFilterSheet } from '@/offers/LoanFilterSheet';
import { OfferList } from '@/offers/OfferList';
import { defaultLoanSort, loanSortOptions, sortOffers } from '@/offers/sorting';
import { SortSheet } from '@/offers/SortSheet';

export default function LoansScreen() {
  const t = useTexts();
  const feed = useLoans();
  const [filters, setFilters] = useState(emptyLoanFilters);
  const [sort, setSort] = useState(defaultLoanSort);
  const [openSheet, setOpenSheet] = useState<'filters' | 'sort' | null>(null);
  const offers = sortOffers(filterLoans(feed.data ?? [], filters), sort);

  return (
    <>
      <OfferList
        feed={feed}
        offers={offers}
        sort={sort}
        sortOptions={loanSortOptions(t)}
        activeFilterCount={countActiveFilters(filters)}
        onOpenFilters={() => setOpenSheet('filters')}
        onOpenSort={() => setOpenSheet('sort')}
        onClearFilters={() => setFilters(emptyLoanFilters)}
      />
      <LoanFilterSheet
        visible={openSheet === 'filters'}
        filters={filters}
        resultCount={offers.length}
        onChange={setFilters}
        onClose={() => setOpenSheet(null)}
      />
      <SortSheet
        visible={openSheet === 'sort'}
        options={loanSortOptions(t)}
        sort={sort}
        onChange={setSort}
        onClose={() => setOpenSheet(null)}
      />
    </>
  );
}
