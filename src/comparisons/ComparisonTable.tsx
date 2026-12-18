import { StyleSheet, View } from 'react-native';

import { AppIcon } from '@/components/AppIcon';
import { AppText } from '@/components/AppText';
import { Notice } from '@/components/Notice';
import { breakAfterHyphens } from '@/format/format';
import { Term } from '@/glossary/Term';
import { useTexts } from '@/i18n/language';
import { colors, fonts, themed, radius, spacing } from '@/theme';

import { cellText, type ComparisonView } from './comparisons';

export function ComparisonTable({ view }: { view: ComparisonView }) {
  const t = useTexts();
  const changedCount = view.rows.reduce(
    (count, row) => count + row.cells.filter(({ changed }) => changed).length,
    0,
  );
  const goneOffers = view.offers.filter(({ current }) => current === null);

  return (
    <View style={styles.container}>
      {goneOffers.map(({ heading }) => (
        <Notice key={heading} message={`${heading}: ${t.savedOfferGone}`} />
      ))}
      <AppText variant="label" accessibilityLiveRegion="polite">
        {changedCount > 0 ? t.changedRowsCount(changedCount) : t.noChangesSinceSaved}
      </AppText>
      <View style={styles.headings}>
        {view.offers.map(({ heading, current }, index) => (
          <AppText
            key={`${heading}-${index}`}
            variant="bodyStrong"
            color={current ? 'navy' : 'text'}
            style={[styles.column, index > 0 && styles.divided]}>
            {breakAfterHyphens(heading)}
          </AppText>
        ))}
      </View>
      {view.rows.map((row) => (
        <View
          key={row.label}
          style={[styles.row, row.changed && styles.changedRow]}
          accessible
          accessibilityLabel={`${row.label}${row.changed ? `, ${t.changedSinceSaved}` : ''}. ${row.cells
            .map((cell, index) => {
              const offer = view.offers[index];
              const text = offer ? cellText(cell, view, offer, t) : t.noData;
              return `${offer?.heading ?? ''}: ${text.replace(/\.$/, '')}`;
            })
            .join('. ')}`}>
          <Term variant="label" color="navy" style={styles.label}>
            {row.label}
          </Term>
          {row.changed ? (
            <View style={styles.badge}>
              <AppIcon name="warning" size={16} color={colors.text} />
              <AppText variant="caption">{t.changedSinceSaved}</AppText>
            </View>
          ) : null}
          <View style={styles.cells}>
            {row.cells.map((cell, index) => {
              const offer = view.offers[index];
              return (
                <AppText
                  key={`${row.label}-${index}`}
                  variant={cell.changed ? 'cellStrong' : 'cell'}
                  style={[styles.column, index > 0 && styles.divided]}>
                  {offer ? breakAfterHyphens(cellText(cell, view, offer, t)) : t.noData}
                </AppText>
              );
            })}
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = themed(() => StyleSheet.create({
  container: { gap: spacing.sm },
  headings: {
    flexDirection: 'row',
    gap: spacing.sm,
    paddingTop: spacing.sm,
    paddingHorizontal: spacing.sm,
    paddingBottom: spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.goldOlive,
  },
  column: { flex: 1, minWidth: 0 },
  row: {
    gap: spacing.xs,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.goldOlive,
  },
  changedRow: {
    borderLeftWidth: 4,
    borderLeftColor: colors.gold,
    borderRadius: radius.sm,
    backgroundColor: colors.bgLight,
  },
  label: { textAlign: 'left', fontFamily: fonts.semiBold },
  divided: {
    paddingLeft: spacing.sm,
    borderLeftWidth: StyleSheet.hairlineWidth,
    borderLeftColor: colors.goldOlive,
  },
  badge: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  cells: { flexDirection: 'row', gap: spacing.sm },
}));
