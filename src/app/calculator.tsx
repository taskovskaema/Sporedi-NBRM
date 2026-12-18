import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { DepositTab } from '@/calculator/DepositTab';
import { LoanTab } from '@/calculator/LoanTab';
import { readTab, type CalculatorParams, type CalculatorTab } from '@/calculator/calculatorModel';
import { Segmented } from '@/components/Segmented';
import { HERO_TOP_COLOR } from '@/home/heroLayout';
import { useTexts } from '@/i18n/language';
import { colors, themed, spacing } from '@/theme';

export default function CalculatorScreen() {
  const t = useTexts();
  const params = useLocalSearchParams<CalculatorParams>();
  const [tab, setTab] = useState<CalculatorTab>(readTab(params.tab));
  const loanParams = readTab(params.tab) === 'loan' ? params : {};
  const depositParams = readTab(params.tab) === 'deposit' ? params : {};

  return (
    <View style={styles.fill}>
      <View style={styles.tabs}>
        <Segmented
          onDark
          items={[
            { key: 'loan', label: t.loanTab },
            { key: 'deposit', label: t.depositTab },
          ]}
          value={tab}
          onChange={setTab}
        />
      </View>
      <View style={[styles.fill, tab !== 'loan' && styles.hidden]}>
        <LoanTab params={loanParams} />
      </View>
      <View style={[styles.fill, tab !== 'deposit' && styles.hidden]}>
        <DepositTab params={depositParams} />
      </View>
    </View>
  );
}

const styles = themed(() => StyleSheet.create({
  fill: { flex: 1, backgroundColor: colors.page },
  tabs: { paddingHorizontal: spacing.lg, paddingTop: spacing.sm, paddingBottom: spacing.xs, backgroundColor: HERO_TOP_COLOR },
  hidden: { display: 'none' },
}));
