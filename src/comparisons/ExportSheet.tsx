import { useState } from 'react';
import { Platform } from 'react-native';

import { AppText } from '@/components/AppText';
import { BottomSheet } from '@/components/BottomSheet';
import { Button } from '@/components/Button';
import { ChoiceGroup } from '@/components/ChoiceGroup';
import { useTexts } from '@/i18n/language';

import { exportComparison, type ExportTarget } from './exportFiles';
import type { ExportFormat, ExportTable } from './exportTable';

type ExportSheetProps = {
  visible: boolean;
  table: () => ExportTable;
  onClose: () => void;
  title?: string;
  formats?: readonly ExportFormat[];
};

const allFormats: readonly ExportFormat[] = ['pdf', 'xlsx', 'csv'];

type Status = { state: 'idle' } | { state: 'busy' } | { state: 'done'; message: string };

export function ExportSheet({ visible, table, onClose, title, formats = allFormats }: ExportSheetProps) {
  const t = useTexts();
  const [chosenFormat, setFormat] = useState<ExportFormat>('pdf');
  const format = formats.includes(chosenFormat) ? chosenFormat : (formats[0] ?? 'pdf');
  const formatLabels: Record<ExportFormat, string> = { pdf: t.formatPdf, xlsx: t.formatXlsx, csv: t.formatCsv };
  const [status, setStatus] = useState<Status>({ state: 'idle' });

  const run = async (target: ExportTarget) => {
    setStatus({ state: 'busy' });
    try {
      const result = await exportComparison(table(), format, target, t);
      setStatus(result.saved ? { state: 'done', message: t.fileSavedToFolder(result.fileName) } : { state: 'idle' });
    } catch {
      setStatus({ state: 'done', message: t.exportFailed });
    }
  };

  const close = () => {
    setStatus({ state: 'idle' });
    onClose();
  };

  const busy = status.state === 'busy';

  return (
    <BottomSheet
      visible={visible}
      title={title ?? t.exportTitle}
      onClose={close}
      footer={
        <>
          {Platform.OS === 'android' ? (
            <Button
              title={t.saveToFolder}
              icon="download"
              variant="secondary"
              disabled={busy}
              onPress={() => run('folder')}
            />
          ) : null}
          <Button title={t.shareFile} icon="share" disabled={busy} onPress={() => run('share')} />
        </>
      }>
      {formats.length > 1 ? (
        <ChoiceGroup
          title={t.exportFormat}
          choices={formats.map((value) => ({ label: formatLabels[value], value }))}
          isSelected={(value) => value === format}
          onSelect={setFormat}
        />
      ) : (
        <AppText variant="label">{`${t.exportFormat}: ${formatLabels[format]}`}</AppText>
      )}
      {Platform.OS === 'android' ? (
        <AppText variant="caption" muted>
          {t.saveToFolderHint}
        </AppText>
      ) : null}
      {status.state === 'busy' ? (
        <AppText variant="label" accessibilityLiveRegion="polite">
          {t.exporting}
        </AppText>
      ) : null}
      {status.state === 'done' ? (
        <AppText variant="label" color="navy" accessibilityLiveRegion="polite">
          {status.message}
        </AppText>
      ) : null}
    </BottomSheet>
  );
}
