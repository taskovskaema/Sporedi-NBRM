import type { ReactNode } from 'react';

import { BottomSheet } from '@/components/BottomSheet';
import { Button } from '@/components/Button';
import { useTexts } from '@/i18n/language';

type FilterSheetProps = {
  visible: boolean;
  resultCount: number;
  onClear: () => void;
  onClose: () => void;
  children: ReactNode;
};

export function FilterSheet(props: FilterSheetProps) {
  const t = useTexts();
  const { visible, resultCount, onClear, onClose, children } = props;
  return (
    <BottomSheet
      visible={visible}
      title={t.filters}
      onClose={onClose}
      footer={
        <>
          <Button title={t.clear} variant="secondary" onPress={onClear} />
          <Button title={t.showOffersCount(resultCount)} onPress={onClose} />
        </>
      }>
      {children}
    </BottomSheet>
  );
}
