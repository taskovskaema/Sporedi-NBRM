import React, { useMemo, useState } from 'react';
import {
  FlatList, Modal, Pressable, SafeAreaView, ScrollView, StyleSheet,
  Text, TextInput, View, KeyboardAvoidingView, Platform, Keyboard, useWindowDimensions,
} from 'react-native';
import type { ImageSourcePropType } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import LoanOfferCard from './LoanOfferCard';
import {
  emptyFilters, filterOffers, hasPositiveInput, isKnown, sortOffers, getRequiredLoan,
} from './creditFilters';
import type { CreditFilters, CreditOfferData, InterestType, SortOption } from './creditFilters';

export type CreditOffer = CreditOfferData & { bankLogo: ImageSourcePropType };
type Props = {
  offers: readonly CreditOffer[];
  savedIds: readonly string[];
  onToggleSaved: (id: string) => void;
  onOpenOffer: (offer: CreditOffer, input: {amount:number|null; months:number|null}) => void;
  loading?: boolean;
};

const C = {
  navy: '#123D68', ink: '#20263D', muted: '#586476',
  pale: '#EEF2F6', border: '#DDE3EA', white: '#FFFFFF',
};
const CATEGORIES = [
  'Потрошувачки-ненаменски', 'Станбени',
  'Потрошувачки-пензионери', 'Потрошувачки-наменски',
];
const RATE_TYPES: { value: InterestType | null; label: string }[] = [
  { value: null, label: 'Сите' }, { value: 'fixed', label: 'Фиксна' },
  { value: 'variable', label: 'Варијабилна' }, { value: 'mixed', label: 'Комбинирана' },
];
const SORTS: { value: SortOption; label: string }[] = [
  { value: 'skt', label: 'Најниска стапка на вкупни трошоци (СВТ)' },
  { value: 'nominal', label: 'Најниска номинална каматна стапка' },
  { value: 'term', label: 'Најдолг максимален рок' },
];
const pretty = (n: number) => new Intl.NumberFormat(['mk-MK','de-DE'], { maximumFractionDigits: 2 }).format(n);
const rate = (n: number | null) => isKnown(n)
  ? new Intl.NumberFormat(['mk-MK','de-DE'], { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n) + ' %'
  : '—';
const currencyName = (s: string) => s === 'MKD' ? 'МКД' : s === 'EUR' ? 'ЕУР' : s;
const cleanDigits = (s: string) => s.replace(/[^0-9]/g, '');

function Option({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ selected }} onPress={onPress}
      style={[s.option, selected && s.optionSelected]}>
      <Text style={[s.optionText, selected && s.optionTextSelected]}>{label}</Text>
    </Pressable>
  );
}

function PickerRow({ label, selected, onPress, multiple = false }: {
  label: string; selected: boolean; onPress: () => void; multiple?: boolean;
}) {
  const icon = multiple
    ? (selected ? 'checkbox' : 'square-outline')
    : (selected ? 'radio-button-on' : 'radio-button-off');
  return (
    <Pressable onPress={onPress} accessibilityRole={multiple ? 'checkbox' : 'radio'}
      accessibilityState={{ checked: selected }} style={s.pickerRow}>
      {label === 'Промотивни понуди' && <Ionicons name="pricetag-outline" size={20} color="#a68d49" />}
      <Text style={s.pickerText}>{label}</Text>
      <Ionicons name={icon} size={23} color={C.navy} />
    </Pressable>
  );
}

export default function CreditOffersScreen({
  offers, savedIds, onToggleSaved, onOpenOffer, loading = false,
}: Props) {
  const [category, setCategory] = useState<string | null>(null);
  const [promoOnly, setPromoOnly] = useState(false);
  const [savedOnly, setSavedOnly] = useState(false);
  const [filters, setFilters] = useState<CreditFilters>(emptyFilters);
  const [draft, setDraft] = useState<CreditFilters>(emptyFilters);
  const [sort, setSort] = useState<SortOption>('skt');
  const [panel, setPanel] = useState<'filters' | 'category' | 'sort' | null>(null);
  const [showBanks, setShowBanks] = useState(false);
  const [price, setPrice] = useState('');
  const [own, setOwn] = useState('');
  const [currency, setCurrency] = useState('MKD');
  const { width, fontScale } = useWindowDimensions();
  const stackFields = width < 350 || fontScale > 1.25;
  const mortgage = category === 'Станбени' && !savedOnly;
  const calculation = getRequiredLoan(price, mortgage ? own : '0');
  const mainError = calculation.error;
  const additionalCount = Number(!!filters.term) + Number(!!filters.rateType) + Number(filters.bankIds.length > 0) + Number(filters.incomeType !== null) + Number(filters.isLoanSecured !== null) + Number(filters.foreignExchangeClause !== null);

  const savedSet = useMemo(() => new Set(savedIds), [savedIds]);
  const currencies = useMemo(() => [...new Set(offers.map(o => o.currency).filter(Boolean))].sort(), [offers]);
  const currencyOptions = currencies.length ? currencies : ['MKD', 'EUR'];
  const selectedCurrency = currencyOptions.includes(currency) ? currency : currencyOptions[0];
  // Preserve category names delivered by the API; unknown categories are added.
  const categories = useMemo(() => [...new Set([...CATEGORIES, ...offers.map(o => o.creditType).filter(Boolean)])], [offers]);
  const banks = useMemo(() => {
    const map = new Map<string, string>();
    offers.forEach(o => map.set(o.bankId, o.bankName));
    return [...map].sort((a, b) => a[1].localeCompare(b[1], 'mk'));
  }, [offers]);
  const bankLabels = useMemo(() => new Map(banks), [banks]);

  const results = useMemo(
    () => sortOffers(filterOffers(offers, filters, category, savedOnly, savedSet, promoOnly), sort),
    [offers, filters, category, savedOnly, savedSet, promoOnly, sort],
  );

  const termInvalid = draft.term !== '' && !hasPositiveInput(draft.term);
  const invalid = termInvalid;

  const clearMain = () => {
    setPrice(''); setOwn('');
    setFilters(prev => ({ ...prev, currency: null, amount: '' }));
  };
  const chooseCurrency = (value: string) => {
    if (value !== selectedCurrency) {
      setCurrency(value); clearMain();
    }
  };
  const applyMain = () => {
    if (mainError) return;
    Keyboard.dismiss();
    setFilters(prev => ({
      ...prev,
      currency: selectedCurrency,
      amount: calculation.amount === null ? '' : String(calculation.amount),
    }));
  };
  const clearAdditional = () => setFilters(prev => ({
    ...prev, term: '', rateType: null, bankIds: [], incomeType: null, isLoanSecured: null, foreignExchangeClause: null,
  }));

  const setField = <K extends keyof CreditFilters,>(key: K, value: CreditFilters[K]) =>
    setDraft(prev => ({ ...prev, [key]: value }));
  const clearField = <K extends keyof CreditFilters,>(key: K) =>
    setFilters(prev => ({
      ...prev,
      [key]: emptyFilters()[key],
      ...(key === 'currency' ? { amount: '' } : {}),
    }));
  const chips: { key: string; label: string; onRemove: () => void }[] = [];
  if (hasPositiveInput(filters.term)) chips.push({ key: 'term', label: filters.term + ' месеци', onRemove: () => clearField('term') });
  if (filters.rateType) chips.push({ key: 'rateType', label: RATE_TYPES.find(r => r.value === filters.rateType)!.label, onRemove: () => clearField('rateType') });
  if (filters.incomeType !== null) chips.push({ key: 'incomeType', label: 'Примања: ' + filters.incomeType, onRemove: () => clearField('incomeType') });
  if (filters.isLoanSecured !== null) chips.push({ key: 'isLoanSecured', label: 'Обезбеден: ' + (filters.isLoanSecured ? 'Да' : 'Не'), onRemove: () => clearField('isLoanSecured') });
  if (filters.foreignExchangeClause !== null) chips.push({ key: 'foreignExchangeClause', label: 'Валутна клаузула: ' + (filters.foreignExchangeClause ? 'Да' : 'Не'), onRemove: () => clearField('foreignExchangeClause') });
  filters.bankIds.forEach(id => chips.push({
    key: 'bank:' + id, label: bankLabels.get(id) ?? id,
    onRemove: () => setFilters(prev => ({ ...prev, bankIds: prev.bankIds.filter(x => x !== id) })),
  }));

  const pickCategory = (value: string | null, onlySaved = false, onlyPromo = false) => {
    if (category !== value || savedOnly !== onlySaved) {
      clearMain();
      const preferred = value === 'Станбени' ? 'EUR' : 'MKD';
      setCurrency(currencyOptions.find(c => c === preferred || currencyName(c) === currencyName(preferred)) ?? currencyOptions[0]);
    }
    setPromoOnly(onlyPromo); setCategory(value); setSavedOnly(onlySaved); setPanel(null);
  };

  return (
    <SafeAreaView style={s.screen}>
      <FlatList
        data={results}
        keyExtractor={item => item.id}
        contentContainerStyle={s.list}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={
          <View style={s.header}>
            <View style={s.titleRow}>
              <Text accessibilityRole="header" style={s.title}>Кредити</Text>
              <View style={s.currencySwitch}>
                {currencyOptions.map(value => (
                  <Pressable key={value} accessibilityRole="button"
                    accessibilityState={{ selected: selectedCurrency === value }}
                    onPress={() => chooseCurrency(value)}
                    style={[s.currencyButton, selectedCurrency === value && s.currencySelected]}>
                    <Text style={[s.currencyText, selectedCurrency === value && s.currencySelectedText]}>{currencyName(value)}</Text>
                  </Pressable>
                ))}
              </View>
            </View>

            <View style={s.actions}>
              <Pressable accessibilityRole="button" accessibilityHint="Избери тип на кредит"
                onPress={() => setPanel('category')} style={[s.dropdown, s.categoryButton]}>
                <Text style={s.dropdownLabel}>{promoOnly ? 'Промотивни понуди' : savedOnly ? 'Зачувани' : category ?? 'Сите кредити'}</Text>
                <Ionicons name="chevron-down" size={20} color={C.navy} />
              </Pressable>
              <Pressable accessibilityRole="button" onPress={() => {
                setDraft({ ...filters, bankIds: [...filters.bankIds] });
                setShowBanks(filters.bankIds.length > 0);
                setPanel('filters');
              }} style={s.filterButton}>
                <Ionicons name="options-outline" size={20} color={C.navy} />
                <Text style={s.actionText}>Филтри{additionalCount ? ' (' + additionalCount + ')' : ''}</Text>
              </Pressable>
            </View>

            <View style={[s.budgetFields, (stackFields || !mortgage) && s.stackedFields]}>
              <View style={s.budgetField}>
                <Text style={[s.fieldLabel, mortgage && !stackFields && s.twoLineLabel]}>
                  {mortgage ? 'Вредност на недвижноста' : 'Износ на кредитот'}
                </Text>
                <View style={s.budgetInput}>
                  <TextInput
                    accessibilityLabel={mortgage ? 'Вредност на недвижноста' : 'Износ на кредитот'}
                    placeholder={mortgage ? '150.000' : '300.000'}
                    placeholderTextColor={C.muted}
                    value={price ? pretty(Number(price)) : ''}
                    onChangeText={v => setPrice(cleanDigits(v).slice(0, 12))}
                    keyboardType="number-pad" style={s.budgetValue}
                  />
                  <Text style={s.budgetUnit}>{currencyName(selectedCurrency)}</Text>
                </View>
              </View>
              {mortgage && <View style={s.budgetField}>
                <Text style={[s.fieldLabel, !stackFields && s.twoLineLabel]}>
                  Сопствено учество{'\n'}<Text style={s.fieldHint}>(ваши средства)</Text>
                </Text>
                <View style={s.budgetInput}>
                  <TextInput accessibilityLabel="Сопствено учество (ваши средства)"
                    placeholder="30.000" placeholderTextColor={C.muted}
                    value={own ? pretty(Number(own)) : ''} onChangeText={v => setOwn(cleanDigits(v).slice(0, 12))}
                    keyboardType="number-pad" style={s.budgetValue}
                  />
                  <Text style={s.budgetUnit}>{currencyName(selectedCurrency)}</Text>
                </View>
                {calculation.percent !== null && !mainError &&
                  <Text style={s.percent}>{pretty(calculation.percent)}% од вредноста</Text>}
              </View>}
            </View>
            {mortgage && <View style={s.requiredBox} accessibilityLiveRegion="polite">
              <Text style={s.requiredLabel}>Потребен кредит</Text>
              <Text style={s.requiredValue}>{calculation.amount !== null && !mainError
                ? pretty(calculation.amount) + ' ' + currencyName(selectedCurrency) : '—'}</Text>
            </View>}
            {!!mainError && <Text accessibilityRole="alert" style={s.error}>{mainError}</Text>}
            <View style={s.actions}>
              <Pressable accessibilityRole="button" accessibilityState={{ disabled: !!mainError }}
                disabled={!!mainError} onPress={applyMain} style={[s.primary, s.mainApply, !!mainError && s.disabled]}>
                <Text style={s.primaryText}>Прикажи понуди</Text>
              </Pressable>
              {(price !== '' || own !== '' || filters.currency !== null) && (
                <Pressable accessibilityRole="button" accessibilityLabel="Исчисти ги внесените износи"
                  onPress={clearMain} style={s.resetMain}>
                  <Ionicons name="close" size={22} color={C.navy} />
                </Pressable>
              )}
            </View>
            {!!chips.length && <View style={s.chipWrap}>
              {chips.map(chip => <Pressable key={chip.key} accessibilityRole="button"
                accessibilityLabel={'Отстрани филтер: ' + chip.label} onPress={chip.onRemove} style={s.chip}>
                <Text style={s.chipText}>{chip.label}</Text>
                <Ionicons name="close" size={16} color={C.navy} />
              </Pressable>)}
              <Pressable onPress={clearAdditional} accessibilityRole="button" style={s.clearLink}>
                <Text style={s.link}>Исчисти ги филтрите</Text>
              </Pressable>
            </View>}
            <View style={s.resultRow}>
              <Text style={s.resultCount} accessibilityLiveRegion="polite">
                {loading ? 'Се вчитуваат понудите...' : 'Понуди'}
              </Text>
              <Pressable accessibilityRole="button" onPress={() => setPanel('sort')} style={s.sortButton}>
                <Text style={s.sortHint}>Подреди</Text>
                <Ionicons name="chevron-down" size={18} color={C.navy}/>
              </Pressable>
            </View>
          </View>
        }
        renderItem={({ item }) => (
          <LoanOfferCard promo={item.promo === true} bankName={item.bankName} bankLogo={item.bankLogo} creditType={item.creditType}
            skt={rate(item.skt)} nominalRate={rate(item.nominalRate)}
            maxAmount={isKnown(item.maxAmount) ? pretty(item.maxAmount) + ' ' + currencyName(item.currency) : '—'}
            interestType={item.interestType}
            maxTermMonths={isKnown(item.maxTermMonths) ? item.maxTermMonths : undefined}
            saved={savedSet.has(item.id)} onToggleSaved={() => onToggleSaved(item.id)}
            onPress={() => onOpenOffer(item, {
              // The home price has already been reduced by the contribution.
              amount: !mainError && currencyName(selectedCurrency) === currencyName(item.currency) ? calculation.amount : null,
              months: hasPositiveInput(filters.term) ? Number(filters.term) : null,
            })} />
        )}
        ListEmptyComponent={!loading ? (
          <View style={s.empty}>
            <Text style={s.emptyTitle}>Нема соодветни понуди</Text>
            <Text style={s.muted}>Променете ги филтрите или изберете друг тип на кредит.</Text>
            <Pressable accessibilityRole="button" onPress={() => { setFilters(emptyFilters()); clearMain(); pickCategory(null); }} style={s.secondary}>
              <Text style={s.actionText}>Прикажи ги сите кредити</Text>
            </Pressable>
          </View>
        ) : null}
      />

      <Modal visible={panel !== null} animationType="slide" presentationStyle="fullScreen" onRequestClose={() => setPanel(null)}>
        <SafeAreaView style={s.screen}>
          <KeyboardAvoidingView style={s.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
            <View style={s.modalHeader}>
              <Text accessibilityRole="header" style={s.modalTitle}>
                {panel === 'filters' ? 'Филтри' : panel === 'category' ? 'Тип на кредит' : 'Подреди понуди'}
              </Text>
              {panel === 'filters' && <Pressable accessibilityRole="button" onPress={() => setDraft(prev => ({ ...prev, term: '', rateType: null, bankIds: [], incomeType: null, isLoanSecured: null, foreignExchangeClause: null }))} style={s.clearLink}>
                <Text style={s.link}>Исчисти</Text>
              </Pressable>}
              <Pressable accessibilityRole="button" accessibilityLabel="Затвори" onPress={() => setPanel(null)} style={s.close}>
                <Ionicons name="close" size={26} color={C.navy} />
              </Pressable>
            </View>

            {panel === 'category' && <ScrollView contentContainerStyle={s.panelContent}>
              <PickerRow label="Сите кредити" selected={!category && !savedOnly && !promoOnly} onPress={() => pickCategory(null)} />
              {categories.map(value => <PickerRow key={value} label={value}
                selected={!savedOnly && category === value} onPress={() => pickCategory(value)} />)}
              <PickerRow label="Промотивни понуди" selected={promoOnly} onPress={() => pickCategory(null, false, true)} />
              <PickerRow label="♡ Зачувани" selected={savedOnly} onPress={() => pickCategory(null, true)} />
            </ScrollView>}

            {panel === 'sort' && <ScrollView contentContainerStyle={s.panelContent}>
              {SORTS.map(option => <PickerRow key={option.value} label={option.label}
                selected={sort === option.value} onPress={() => { setSort(option.value); setPanel(null); }} />)}
            </ScrollView>}

            {panel === 'filters' && <>
              <ScrollView contentContainerStyle={s.panelContent} keyboardShouldPersistTaps="handled">
                <Text style={s.sectionTitle}>Рок на отплата (месеци)</Text>
                <View style={s.inputShell}>
                  <TextInput accessibilityLabel="Рок на отплата во месеци" placeholder="Пр. 60"
                    placeholderTextColor={C.muted} value={draft.term} onChangeText={v => setField('term', cleanDigits(v))}
                    keyboardType="number-pad" maxLength={4} style={s.input} />
                  <Text style={s.unit}>месеци</Text>
                </View>
                {termInvalid && <Text style={s.error}>Внесете позитивен рок.</Text>}
                <Text style={s.help}>Се прикажуваат понуди чиј максимален износ и рок ги покриваат внесените вредности.</Text>

                <Text style={s.sectionTitle}>Тип на камата</Text>
                <View style={s.optionWrap}>
                  {RATE_TYPES.map(option => <Option key={option.label} label={option.label}
                    selected={draft.rateType === option.value} onPress={() => setField('rateType', option.value)} />)}
                </View>

                <Pressable accessibilityRole="button" accessibilityState={{ expanded: showBanks }}
                  onPress={() => setShowBanks(v => !v)} style={s.bankHeading}>
                  <Text style={s.sectionTitle}>Банки{draft.bankIds.length ? ' (' + draft.bankIds.length + ')' : ''}</Text>
                  <Ionicons name={showBanks ? 'chevron-up' : 'chevron-down'} size={20} color={C.navy} />
                </Pressable>
                <Text style={s.muted}>{draft.bankIds.length ? 'Избрани банки' : 'Сите банки'}</Text>
                {showBanks && banks.map(([id, label]) => <PickerRow key={id} label={label}
                  selected={draft.bankIds.includes(id)} multiple
                  onPress={() => setDraft(p => ({
                    ...p, bankIds: p.bankIds.includes(id) ? p.bankIds.filter(x => x !== id) : [...p.bankIds, id],
                  }))} />)}
                <Text style={s.sectionTitle}>Примања во</Text>
                <View style={s.optionWrap}>
                  {[null, 'Банката', 'Друга банка'].map(value => <Option key={String(value)}
                    label={value ?? 'Сите'} selected={draft.incomeType === value}
                    onPress={() => setField('incomeType', value)} />)}
                </View>
                <Text style={s.sectionTitle}>Обезбеден кредит</Text>
                <View style={s.optionWrap}>
                  {[null, true, false].map(value => <Option key={String(value)}
                    label={value === null ? 'Сите' : value ? 'Да' : 'Не'}
                    selected={draft.isLoanSecured === value} onPress={() => setField('isLoanSecured', value)} />)}
                </View>
                <Text style={s.sectionTitle}>Валутна клаузула</Text>
                <View style={s.optionWrap}>
                  {[null, true, false].map(value => <Option key={String(value)}
                    label={value === null ? 'Сите' : value ? 'Да' : 'Не'}
                    selected={draft.foreignExchangeClause === value} onPress={() => setField('foreignExchangeClause', value)} />)}
                </View>
              </ScrollView>
              <View style={s.bottom}>
                <Pressable disabled={invalid} accessibilityRole="button" onPress={() => {
                  setFilters(prev => ({ ...prev, term: draft.term, rateType: draft.rateType, bankIds: [...draft.bankIds], incomeType: draft.incomeType, isLoanSecured: draft.isLoanSecured, foreignExchangeClause: draft.foreignExchangeClause })); setPanel(null);
                }} style={[s.primary, invalid && s.disabled]}>
                  <Text style={s.primaryText}>Прикажи понуди</Text>
                </Pressable>
              </View>
            </>}
          </KeyboardAvoidingView>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  titleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 },
  currencySwitch: { flexDirection: 'row', flexWrap: 'wrap', borderWidth: 1, borderColor: C.border, borderRadius: 9, overflow: 'hidden' },
  currencyButton: { minHeight: 44, minWidth: 50, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 9 },
  currencySelected: { backgroundColor: C.navy },
  currencyText: { color: C.navy, fontWeight: '600', fontSize: 14 },
  currencySelectedText: { color: C.white },
  categoryButton: { flex: 1, minHeight: 48, padding: 10 },
  filterButton: { minHeight: 48, borderColor: C.navy, borderWidth: 1, borderRadius: 10, paddingHorizontal: 12, flexDirection: 'row', gap: 7, alignItems: 'center', justifyContent: 'center' },
  budgetFields: { flexDirection: 'row', gap: 12, marginTop: 7 },
  stackedFields: { flexDirection: 'column' },
  budgetField: { flex: 1, minWidth: 0, gap: 6 },
  fieldLabel: { color: C.ink, fontSize: 14, lineHeight: 19, fontWeight: '600' },
  twoLineLabel: { minHeight: 42 },
  fieldHint: { fontSize: 12, color: C.muted, fontWeight: '400' },
  budgetInput: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: C.border, borderRadius: 9, paddingHorizontal: 10, gap: 4, minHeight: 52 },
  budgetValue: { flex: 1, minWidth: 0, color: C.navy, fontSize: 18, fontWeight: '600', paddingVertical: 11 },
  budgetUnit: { color: C.muted, fontSize: 12, fontWeight: '600' },
  percent: { color: C.muted, fontSize: 12, lineHeight: 17 },
  requiredBox: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', backgroundColor: C.pale, borderRadius: 10, padding: 14, gap: 8 },
  requiredLabel: { color: C.ink, fontSize: 15, fontWeight: '600' },
  requiredValue: { color: C.navy, fontSize: 22, fontWeight: '700', fontVariant: ['tabular-nums'] },
  mainApply: { flex: 1 },
  resetMain: { width: 48, minHeight: 48, borderRadius: 10, backgroundColor: C.pale, justifyContent: 'center', alignItems: 'center' },
  sortButton: { minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 6 },
  screen: { flex: 1, backgroundColor: C.white },
  flex: { flex: 1 },
  list: { paddingHorizontal: 16, paddingBottom: 22 },
  toolbar: { paddingHorizontal: 16, paddingTop: 16, paddingBottom: 10, gap: 12, backgroundColor: C.white },
  header: { paddingTop: 16, paddingBottom: 12, gap: 12 },
  resultRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6 },
  sortHint: { color: C.navy, fontSize: 14, fontWeight: '600' },
  title: { fontSize: 29, fontWeight: '700', color: C.ink, marginBottom: 5 },
  dropdown: { minHeight: 54, padding: 13, borderRadius: 10, borderWidth: 1, borderColor: C.navy, flexDirection: 'row', alignItems: 'center', gap: 10 },
  dropdownLabel: { flex: 1, color: C.navy, fontSize: 16, fontWeight: '600' },
  actions: { flexDirection: 'row', gap: 10 },
  action: { flex: 1, minHeight: 48, padding: 9, borderRadius: 10, borderWidth: 1, borderColor: C.navy, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 7 },
  actionText: { color: C.navy, fontSize: 15, fontWeight: '600' },
  resultCount: { fontSize: 18, fontWeight: '700', color: C.ink, marginTop: 2 },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 7, alignItems: 'center' },
  chip: { backgroundColor: C.pale, borderRadius: 18, paddingHorizontal: 10, minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 8, maxWidth: '100%' },
  chipText: { color: C.navy, fontSize: 14, flexShrink: 1 },
  clearLink: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 4 },
  link: { color: C.navy, fontSize: 14, fontWeight: '600', textDecorationLine: 'underline' },
  modalHeader: { flexDirection: 'row', alignItems: 'center', gap: 12, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: C.border, padding: 16 },
  modalTitle: { flex: 1, color: C.ink, fontSize: 23, fontWeight: '700' },
  close: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  panelContent: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 28 },
  sectionTitle: { color: C.ink, fontSize: 16, fontWeight: '600', marginTop: 20, marginBottom: 10 },
  optionWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  option: { minHeight: 44, paddingHorizontal: 15, paddingVertical: 10, borderRadius: 9, borderWidth: 1, borderColor: C.border, justifyContent: 'center' },
  optionSelected: { backgroundColor: C.pale, borderColor: C.navy },
  optionText: { color: C.ink, fontSize: 15 },
  optionTextSelected: { color: C.navy, fontWeight: '700' },
  inputShell: { minHeight: 54, borderWidth: 1, borderRadius: 10, borderColor: C.border, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, gap: 8 },
  input: { paddingVertical: 12, flex: 1, fontSize: 18, color: C.ink },
  unit: { fontSize: 15, color: C.muted },
  help: { color: C.muted, fontSize: 13, lineHeight: 18, marginTop: 10 },
  error: { color: '#A32626', fontSize: 14, marginTop: 6 },
  muted: { fontSize: 14, color: C.muted, lineHeight: 20 },
  bankHeading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 48, marginTop: 9 },
  pickerRow: { minHeight: 54, paddingVertical: 13, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: C.border, gap: 10 },
  pickerText: { flex: 1, fontSize: 16, color: C.ink },
  bottom: { borderTopWidth: 1, borderTopColor: C.border, backgroundColor: C.white, padding: 16 },
  primary: { backgroundColor: C.navy, borderRadius: 11, minHeight: 54, alignItems: 'center', justifyContent: 'center', padding: 12 },
  primaryText: { fontSize: 17, fontWeight: '700', color: C.white },
  disabled: { opacity: 0.45 },
  empty: { paddingVertical: 35, alignItems: 'center', gap: 12 },
  emptyTitle: { fontSize: 18, fontWeight: '700', color: C.ink, textAlign: 'center' },
  secondary: { minHeight: 45, padding: 12, borderRadius: 9, borderWidth: 1, borderColor: C.navy, alignItems: 'center', justifyContent: 'center' },
});
