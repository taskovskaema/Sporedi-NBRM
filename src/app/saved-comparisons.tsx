import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';

import { formatSavedAt, newestFirst, offerHeading, type SavedComparison } from '@/comparisons/comparisons';
import { useComparisons } from '@/comparisons/ComparisonsProvider';
import { AppText } from '@/components/AppText';
import { BottomSheet } from '@/components/BottomSheet';
import { Button } from '@/components/Button';
import { InputField } from '@/components/InputField';
import { MessageView } from '@/components/MessageView';
import { Screen } from '@/components/Screen';
import { breakAfterHyphens } from '@/format/format';
import { useTexts } from '@/i18n/language';
import { colors, themed, radius, spacing } from '@/theme';

const NAME_LIMIT = 80;

export default function SavedComparisonsScreen() {
  const t = useTexts();
  const router = useRouter();
  const { comparisons, rename, remove } = useComparisons();
  const [renaming, setRenaming] = useState<SavedComparison | null>(null);
  const [name, setName] = useState('');

  const startRename = (comparison: SavedComparison) => {
    setName(comparison.name);
    setRenaming(comparison);
  };

  const confirmDelete = (comparison: SavedComparison) =>
    Alert.alert(t.deleteIt, t.deleteComparisonQuestion(comparison.name), [
      { text: t.cancel, style: 'cancel' },
      { text: t.deleteIt, style: 'destructive', onPress: () => remove(comparison.id) },
    ]);

  const saveName = () => {
    if (renaming) {
      rename(renaming.id, name);
    }
    setRenaming(null);
  };

  return (
    <>
      <Screen>
        {comparisons.length === 0 ? (
          <MessageView icon="bookmark" title={t.noSavedComparisons} message={t.savedComparisonsHelp} />
        ) : (
          newestFirst(comparisons).map((comparison) => (
            <View key={comparison.id} style={styles.card}>
              <AppText variant="heading" color="navy">
                {comparison.name}
              </AppText>
              <AppText variant="caption" muted>
                {`${comparison.kind === 'loan' ? t.loans : t.deposits} · ${t.comparisonSavedAt(
                  formatSavedAt(comparison.savedAt),
                )}`}
              </AppText>
              <View style={styles.offers}>
                {comparison.offers.map((offer) => (
                  <AppText key={`${comparison.id}-${offer.id}`} variant="cell">
                    {`• ${breakAfterHyphens(offerHeading(offer, t))}`}
                  </AppText>
                ))}
              </View>
              <View style={styles.actions}>
                <Button
                  title={t.openIt}
                  accessibilityLabel={`${t.openIt}: ${comparison.name}`}
                  onPress={() =>
                    router.push({ pathname: '/saved-comparison/[id]', params: { id: comparison.id } })
                  }
                />
                <Button
                  title={t.renameIt}
                  icon="edit"
                  variant="secondary"
                  accessibilityLabel={`${t.renameIt}: ${comparison.name}`}
                  onPress={() => startRename(comparison)}
                />
                <Button
                  title={t.deleteIt}
                  icon="remove"
                  variant="secondary"
                  accessibilityLabel={`${t.deleteIt}: ${comparison.name}`}
                  onPress={() => confirmDelete(comparison)}
                />
              </View>
            </View>
          ))
        )}
      </Screen>
      <BottomSheet
        visible={renaming !== null}
        title={t.renameIt}
        onClose={() => setRenaming(null)}
        footer={
          <>
            <Button title={t.cancel} variant="secondary" onPress={() => setRenaming(null)} />
            <Button title={t.saveName} disabled={name.trim() === ''} onPress={saveName} />
          </>
        }>
        <InputField label={t.comparisonName} value={name} onChange={setName} maxLength={NAME_LIMIT} />
      </BottomSheet>
    </>
  );
}

const styles = themed(() => StyleSheet.create({
  card: {
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  offers: { gap: 2 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
}));
