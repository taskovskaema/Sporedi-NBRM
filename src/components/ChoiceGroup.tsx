import { StyleSheet, View } from 'react-native';

import { Term } from '@/glossary/Term';
import { spacing } from '@/theme';

import { AppText } from './AppText';
import { Chip } from './Chip';

export type Choice<Value> = { label: string; value: Value };

type ChoiceGroupProps<Value> = {
  title: string;
  hint?: string;
  choices: readonly Choice<Value>[];
  isSelected: (value: Value) => boolean;
  onSelect: (value: Value) => void;
};

export function ChoiceGroup<Value>({
  title,
  hint,
  choices,
  isSelected,
  onSelect,
}: ChoiceGroupProps<Value>) {
  if (choices.length === 0) {
    return null;
  }
  return (
    <View style={styles.group}>
      <Term variant="bodyStrong">{title}</Term>
      {hint ? (
        <AppText variant="caption" muted>
          {hint}
        </AppText>
      ) : null}
      <View style={styles.chips}>
        {choices.map(({ label, value }) => (
          <Chip
            key={label}
            label={label}
            accessibilityLabel={`${title}: ${label}`}
            selected={isSelected(value)}
            onPress={() => onSelect(value)}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  group: { gap: spacing.sm },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
});
