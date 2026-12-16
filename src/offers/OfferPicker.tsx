import { useState } from 'react';
import { FlatList, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { Offer } from '@/api/types';
import { FullScreenModal } from '@/components/FullScreenModal';
import { MessageView } from '@/components/MessageView';
import { useTexts } from '@/i18n/language';
import { colors, minTouchSize, radius, spacing, typography } from '@/theme';

import { OfferCard } from './OfferCard';
import { searchOffers } from './searchOffers';
import { useBankDirectory } from './useBankDirectory';

type OfferPickerProps<Item extends Offer> = {
  visible: boolean;
  offers: readonly Item[];
  onSelect: (offer: Item) => void;
  onClose: () => void;
};

export function OfferPicker<Item extends Offer>(props: OfferPickerProps<Item>) {
  const t = useTexts();
  const { visible, offers, onSelect, onClose } = props;
  const [query, setQuery] = useState('');
  const { shortName } = useBankDirectory();
  const insets = useSafeAreaInsets();

  return (
    <FullScreenModal visible={visible} title={t.chooseOffer} onClose={onClose}>
      <View style={styles.searchBox}>
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder={t.searchOffersHint}
          placeholderTextColor={colors.text}
          accessibilityLabel={t.searchOffers}
          style={styles.search}
        />
      </View>
      <FlatList
        data={searchOffers(offers, query, shortName, t)}
        keyExtractor={({ id }) => String(id)}
        keyboardShouldPersistTaps="handled"
        initialNumToRender={5}
        contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + spacing.lg }]}
        ListEmptyComponent={<MessageView icon="search" title={t.noOffersFound} />}
        renderItem={({ item }) => (
          <OfferCard
            offer={item}
            shortName={shortName(item.bankName)}
            onPress={() => {
              onSelect(item);
              onClose();
            }}
          />
        )}
      />
    </FullScreenModal>
  );
}

const styles = StyleSheet.create({
  searchBox: { padding: spacing.lg, paddingBottom: 0 },
  search: {
    ...typography.body,
    lineHeight: undefined,
    minHeight: minTouchSize,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.navy,
    color: colors.text,
  },
  list: { padding: spacing.lg, gap: spacing.md },
});
