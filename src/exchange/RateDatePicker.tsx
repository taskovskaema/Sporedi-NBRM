import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { useState } from 'react';
import { Platform } from 'react-native';

import { BottomSheet } from '@/components/BottomSheet';
import { useLanguage, useTexts } from '@/i18n/language';

type DatePickerOptions = { value: Date; maximumDate: Date; onPick: (date: Date) => void };

const pickerLocales = { mk: 'mk-MK', en: 'en-GB', sq: 'sq-AL' } as const;

export function useRateDatePicker({ value, maximumDate, onPick }: DatePickerOptions) {
  const t = useTexts();
  const language = useLanguage();
  const [sheetVisible, setSheetVisible] = useState(false);

  const open = () => {
    if (Platform.OS === 'android') {
      DateTimePickerAndroid.open({
        value,
        mode: 'date',
        maximumDate,
        onValueChange: (_event, date) => onPick(date),
      });
      return;
    }
    setSheetVisible(true);
  };

  const sheet =
    Platform.OS === 'android' ? null : (
      <BottomSheet visible={sheetVisible} title={t.chooseDate} onClose={() => setSheetVisible(false)}>
        <DateTimePicker
          value={value}
          mode="date"
          display="inline"
          maximumDate={maximumDate}
          locale={pickerLocales[language]}
          onValueChange={(_event, date) => {
            onPick(date);
            setSheetVisible(false);
          }}
        />
      </BottomSheet>
    );

  return { open, sheet };
}
