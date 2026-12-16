import type { ReactNode } from 'react';

import { BottomSheet } from '@/components/BottomSheet';
import { Button } from '@/components/Button';

type FilterSheetProps = {
  visible: boolean;
  resultCount: number;
  onClear: () => void;
  onClose: () => void;
  children: ReactNode;
};

export function FilterSheet(props: FilterSheetProps) {
  const { visible, resultCount, onClear, onClose, children } = props;
  return (
    <BottomSheet
      visible={visible}
      title="Филтри"
      onClose={onClose}
      footer={
        <>
          <Button title="Исчисти" variant="secondary" onPress={onClear} />
          <Button title={`Прикажи (${resultCount})`} onPress={onClose} />
        </>
      }>
      {children}
    </BottomSheet>
  );
}
