import { useState } from 'react';

import { useDeposits } from '@/api/hooks';
import { countActiveFilters, emptyDepositFilters, filterDeposits } from '@/offers/filters';
import { DepositFilterSheet } from '@/offers/DepositFilterSheet';
import { OfferList } from '@/offers/OfferList';
import { defaultDepositSort, depositSortOptions, sortOffers } from '@/offers/sorting';
import { SortSheet } from '@/offers/SortSheet';

export default function DepositsScreen() {
  const feed = useDeposits();
  const [filters, setFilters] = useState(emptyDepositFilters);
  const [sort, setSort] = useState(defaultDepositSort);
  const [openSheet, setOpenSheet] = useState<'filters' | 'sort' | null>(null);
  const offers = sortOffers(filterDeposits(feed.data ?? [], filters), sort);

  return (
    <>
      <OfferList
        feed={feed}
        offers={offers}
        sort={sort}
        sortOptions={depositSortOptions}
        activeFilterCount={countActiveFilters(filters)}
        onOpenFilters={() => setOpenSheet('filters')}
        onOpenSort={() => setOpenSheet('sort')}
        onClearFilters={() => setFilters(emptyDepositFilters)}
      />
      <DepositFilterSheet
        visible={openSheet === 'filters'}
        filters={filters}
        resultCount={offers.length}
        onChange={setFilters}
        onClose={() => setOpenSheet(null)}
      />
      <SortSheet
        visible={openSheet === 'sort'}
        options={depositSortOptions}
        sort={sort}
        onChange={setSort}
        onClose={() => setOpenSheet(null)}
      />
    </>
  );
}
