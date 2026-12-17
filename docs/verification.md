# Verification log

## Summary (16.12.2026)

| Area | Compared with | Result |
|---|---|---|
| Loan and deposit lists | Website and API, three filter sets | Same rows, order and totals |
| Loan, deposit and reverse formulas | Reference values | Equal to two decimals |
| Comparison of offers | Separate calculation | Equal |
| Offer analysis | Original text of ten offers | All quotes are literal |
| Glossary | Cited pages of the NBRM brochures | Wording confirmed |
| Exchange rates | www.nbrm.mk home page and service | Equal |
| Map | OpenStreetMap answer and separate distance calculation | Equal |
| Use without a network | Airplane mode with a cold start | All screens usable |
| Release preparation | TypeScript, 166 tests, lint, `expo-doctor`, Android and iOS bundles, Android project generation | Passed |

Not verified: iOS on a simulator or phone (needs a Mac), Android versions other than 16, the installed APK
(the app was tested in Expo Go), and the Google map in an installed Android app (needs a key).

## Step 3 – Loan and deposit lists (16.12.2026)

Each combination was run on three places: https://sporedi.nbrm.mk/ (filters chosen in the page), the API (curl-style POST) and the app on the Android 16 emulator. The first five rows are listed. All three sources returned the same rows, order and totals.

### A. Станбени, Комбинирана, ЕУР, 240 месеци, Примања во Банката, Обезбеден: Да – номинална стапка, растечки

Total: website 22, API 22, app 22.

| Institution | Max amount | Max term | Nominal % | ГСТ % | Website = API = app |
|---|---|---|---|---|---|
| ТТК Банка АД Скопје | 300.000 ЕУР | 360 | 2,90 | 3,43 | yes |
| Стопанска Банка АД Скопје | 300.000 ЕУР | 360 | 3,00 | 4,79 | yes |
| Комерцијална Банка АД Скопје | 500.000 ЕУР | 360 | 3,00 | 4,50 | yes |
| АЛТА банка AД Битола | 200.000 ЕУР | 360 | 3,00 | 4,68 | yes |
| Халкбанк АД Скопје | 400.000 ЕУР | 360 | 3,00 | 3,97 | yes |

### B. Потрошувачки-ненаменски, Комбинирана, МКД, 60 месеци, Примања во Банката, Обезбеден: Не – ГСТ, растечки

Total: website 13, API 13, app 13.

| Institution | Max amount | Max term | Nominal % | ГСТ % | Website = API = app |
|---|---|---|---|---|---|
| ТТК Банка АД Скопје | 2.100.000 ден. | 95 | 4,80 | 5,14 | yes |
| ТТК Банка АД Скопје | 1.200.000 ден. | 95 | 5,00 | 5,35 | yes |
| ТТК Банка АД Скопје | 2.100.000 ден. | 84 | 5,00 | 5,35 | yes |
| Централна кооперативна банка АД Скопје | 2.000.000 ден. | 120 | 4,80 | 6,31 | yes |
| ТТК Банка АД Скопје | 1.200.000 ден. | 84 | 5,20 | 6,37 | yes |

### C. Депозити: МКД, 12 месеци, Фиксна – номинална стапка, опаѓачки

Total: website 22, API 22, app 22.

| Institution | Min amount | Term | Nominal % | Website = API = app |
|---|---|---|---|---|
| М Банка АД Скопје | 60.000 ден. | 12 | 3,10 | yes |
| Централна кооперативна банка АД Скопје | 10.000 ден. | 12 | 3,00 | yes |
| Универзална инвестициона банка АД Скопје | 1.000 ден. | 12 | 2,60 | yes |
| Централна кооперативна банка АД Скопје | 10.000 ден. | 12 | 2,06 | yes |
| Шпаркасе банка АД Скопје | 6.000 ден. | 12 | 1,90 | yes |

### Field meanings confirmed against the website

- Deposit `maxAmount` is labelled "Минимален износ на депозит" on the website, so the app treats it as the minimum deposit.
- Loan `deadlineMonths` is labelled "Максимален рок". The term filter returns offers whose maximum term is at least the chosen term.
- Some `urlDeposit` values are plain text, not links. The app shows "Нема податок" and links to the institution's official website.

## Step 4 – Calculators (16.12.2026)

Checked on the Android 16 emulator against the live API and the formulas.

| Case | App | Expected |
|---|---|---|
| Loan 61866, 300.000 ден., 84 months | 4.311,01 / 362.125,07 / 62.125,07 | same |
| Manual rate 4,5 %, 3.000.000 ден., 84 months | 41.700,48 / 3.502.840,65 / 502.840,65 | same |
| Last row of the repayment plan | 0,00 | 0,00 |
| Amount above the offer maximum | warning, no result | warning |
| Deposit 100.000 ден., 36 months, Можности 4,00 % | 12.000,00 | 12.000,00 |
| Deposit 100.000 ден., 36 months, Силк Роуд 3,90 % | 11.700,00 | 11.700,00 |
| Deposit 100.000 ден., 36 months, Халкбанк 3,50 % | 10.500,00 | 10.500,00 |
| Amount below the offer minimum (deposit 96119) | warning, no result | warning |
| Loan 61901 with single principal repayment | notice with the original sentence | notice |

## Step 5 – Compare offers (16.12.2026)

Three denar loans, 500.000 ден., 60 months, calculated independently from the live API rates.

| Loan | Nominal % | Monthly | Total | Interest | App |
|---|---|---|---|---|---|
| 61867 Стопанска | 5,50 | 9.550,58 | 573.034,87 | 73.034,87 | same |
| 61877 ТТК | 5,30 | 9.504,49 | 570.269,56 | 70.269,56 | same |
| 61895 Комерцијална | 4,90 | 9.412,73 | 564.763,61 | 64.763,61 | same |

Offers in different currencies show a notice, keep their own currency and no amount is marked as lowest.
A fourth offer and a different product kind are refused with a message. The selection survives an app restart.

## Step 6 – Offer analysis (16.12.2026)

Opened on the emulator and read against the original `additionalData`: 61869, 61884, 61890, 61901, 61943,
61951, 61961, 61989, 62013, 62026. Every quoted line exists literally in the offer text and empty categories
show "Нема наведени информации". An automated test repeats the literal-text rule for all saved offers.
The period bar is shown only when exactly one fixed period is stated. Offers with several possible periods
(for example 61952) show the rate type and the quotes instead.

## Step 7 – Reverse loan search (16.12.2026)

Input 5.000 ден. per month, 84 months, МКД: 81 offers, sorted by the possible amount.

| Case | Result |
|---|---|
| Loan 61867, 5,50 % | 347.946,08 ден. |
| 347.946,08 ден. back in the loan calculator | 5.000,00 ден. per month |
| First result АЛТА 1,00 %: 405.474,00 ден. opened in the calculator | 5.000,00 ден. per month |
| Loan 61866 with maximum 300.000 ден. | capped at 300.000, total 362.125,07 ден. |

## Step 8 – Glossary (16.12.2026)

The four source PDFs were downloaded from www.nbrm.mk and answer with HTTP 200. Each explanation was checked
word by word against the cited page; the few words not on the page are connecting or inflected forms of the
same text. Tapping a term opens the explanation and the source opens in the browser.
Terms without an NBRM definition are listed in `docs/glossary-missing.md`.

## Step 9 – Exchange rates (16.12.2026)

| Currency | www.nbrm.mk home page | Service | App |
|---|---|---|---|
| EUR | 61.6083 | 61.6083 | 61,6083 |
| USD | 57.4008 | 57.4008 | 57,4008 |
| GBP | 73.6193 | 73.6193 | 73,6193 |
| CHF | 66.0962 | 66.0962 | 66,0962 |

100 EUR = 6.160,83 MKD and back to 100 EUR; 100 USD = 93,17 EUR. The service answers HTTP 404 for a date
without a list; the app then asks for the last seven days and shows the latest date. Weekend dates
(12 and 13.12.2026) are published by the service with the previous list.

## Step 10 – Bank and ATM map (16.12.2026)

OpenStreetMap through the Overpass API returned 479 places (236 ATMs, 243 banks); the app shows 479.
The bank matching of all 479 places was read through by hand. Filter Халкбанк + Банкомати: 17 in the raw data,
17 in the app. With a simulated position in the centre of Skopje (emulator only), the nearest places and their
order match an independent distance calculation: 0,076 / 0,111 / 0,132 / 0,138 / 0,151 km.
Checked: permission denied, location unavailable, loading failure with retry, second launch from the cache,
cluster zoom, marker details, list view, directions opening Google Maps.
No coordinates are written in the source code; the first map view is calculated from the downloaded places.

## Step 11 – Polish and robustness (16.12.2026)

Audit of `src`, `app.json` and `app.config.ts` for bank names (compared with the names, short names and BIC codes
from `/bank`), published rates and amounts, percentages, logging, comments and e-mail fields: nothing found outside tests.

Checked on the Android 16 emulator:
- airplane mode with a cold start after one launch: every screen opens with the stored data, and an offline
  notice shows the time of the last update where the refresh failed;
- first launch without a network: error message with retry, and the loan calculator still works with a rate typed
  by hand (300.000, 5,5 %, 84 months = 4.311,01);
- the offers refresh by themselves when the network is back and the app returns to the foreground;
- system font size 200 %: home, more, exchange rates, education, reverse search, map, analysis and comparison. Only the
  title "Обратно пребарување" is shortened with dots at that size;
- buttons have labels for screen readers; unknown link and cold deep link with the back button.

## Step 13 – Language switch (16.12.2026)

A scan of the syntax tree of all files in `src` (JSX text, label and title props, every literal with Cyrillic letters)
found no interface text outside `src/i18n/mk.ts` and `src/i18n/en.ts`. What is left: glossary definitions and brochure
titles, patterns that read the published texts, published values used for logic and the alphabet used for sorting.

Checked on the Android 16 emulator:
- all screens in English: the only Cyrillic texts are data from the National Bank, the banks and the exchange rate
  service, the glossary and the quotes; the glossary and the analysis say that these texts are in Macedonian;
- offer 62031 in English against the live API: 5,50 % / 7,70 % / 84 / 300.000 in both; the calculator gives
  4.311,01 / 362.125,07 / 62.125,07 as in Macedonian;
- filters, sorting, alerts, comparison, repayment plan and map in English; large system font on the home screen;
- the choice is kept after a cold restart, and switching back to Macedonian restores all screens.

No English version of the educational brochures was found on www.nbrm.mk, so the definitions stay in Macedonian.

## Step 14 – My budget (16.12.2026)

Checked on the Android 16 emulator with amounts typed by hand:
- income 45.000, expenses 12.500,50 and 8.000: total 20.500,50, money left 24.499,50;
- a payment of 24.499,51 is rejected, 5.000 is accepted and opens the reverse search with 5000,00 in МКД;
- with 84 months the reverse search lists 81 offers, and the live API has 81 rows in МКД with a term of at least
  84 months. First result at 1,00 %: 405.474,00, the same as an independent calculation with the formula;
- expenses higher than the income give −3.000,00 and no payment field; an invalid amount stops the calculation;
- the budget is kept after a cold restart and is gone after "Избриши го буџетот"; English and large system font.

Privacy: the budget is written only to the storage of the app. There is no network call or logging in `src/budget`
or `src/app/budget.tsx`, and the entered values were not found in the device log. `allowBackup` is off, so Android does
not copy the storage to a cloud backup; on iOS the storage library excludes it from backups by default.

The source line links to page 32 of the National Bank brochure, which explains how to plan a budget. The app shows no
recommended share of the income.

## Change 3 – Rates for a chosen date (17.12.2026)

GetExchangeRate called with StartDate = EndDate = the date:

| Date | Day | Answer | List | EUR | USD |
|---|---|---|---|---|---|
| 11.12.2026 | Friday | 200, 31 rows | no. 231, 11.12.2026 | 61,6250 | 56,7711 |
| 13.12.2026 | Sunday | 200, 31 rows | no. 232, 13.12.2026 | 61,6196 | 56,9497 |
| 17.12.2025 | a year ago | 200, 32 rows | no. 239, 17.12.2025 | 61,4906 | 52,2169 |
| 18.12.2026 | future | 404 | – | – | – |
| 01.01.1990 | before the data | 404 | – | – | – |

The service publishes a list for every calendar day, weekends and holidays included (01.01.2026, 02.08.2026). The
earliest date found with data is 01.01.1993; all dates tried in 1992 answer 404. The earlier-list fallback is therefore
covered by unit tests; with the live service it was not reached.

The app shows the same values for all three dates. The website nbrm.mk loads its table from a different endpoint
(NbrmCustomControls/GetEXRates); for 17.12.2025 it returns list no. 239 with EUR 61,4906, USD 52,2169 and
GBP 70,1627, the same as the app. Its buy and sell fields are empty.

Checked on the Android 16 emulator: future days cannot be chosen in the calendar; 15.06.1998 shows the old currencies
(DEM, FRF, ITL …) with "за 100" units, XBA in a neutral circle and the converter starting with USD because that list has
no EUR; 01.01.1990 shows "Нема податок за избраниот датум" without any rates; "Денес" and a cold restart return to today;
English. Lists for past dates are kept only in memory and are not written to the device.

## Change 4 – Offer cards redesign (17.12.2026)

Three cards compared with POST `/loan` and `/deposit` (body `{}`) on 17.12.2026:

| Card | API | App |
|---|---|---|
| АЛТА банка, Потрошувачки-наменски | totalCostRate 0.28, nominal 0, maxAmount 4000 ЕУР, Фиксна, 2026-12-17 | 0,28 %, 0,00 %, 4.000 ЕУР, Фиксна · Податоци од 17.12.2026 |
| Халкбанк, Станбени | totalCostRate 3.97, nominal 3, maxAmount 400000 ЕУР, Комбинирана, 2026-12-17 | 3,97 %, 3,00 %, 400.000 ЕУР, Комбинирана · Податоци од 17.12.2026 |
| Штедилница Можности, deposit | not sight, МКД, nominal 4, 25 months, amount 1000, Фиксна, 2026-12-17 | Орочен депозит · МКД, 4,00 %, 25 месеци, 1.000 ден., Фиксна · Податоци од 17.12.2026 |

Bank logos are bundled in `assets/banks/<bankId>.png` and mapped by bankId. Each one was downloaded from the bank's own
website (the `baseUrl` from `/bank`): 1, 2, 3, 22, 23, 26, 32, 34, 35, 40, 43, 44, 45. Халкбанк (42) shows the neutral
circle with its short name: its server blocked the image request, and the logo inside its page has no colour of its own.

Checked on the Android 16 emulator: loans, deposits, savings calculator and reverse search show the new card; tapping
the card opens the detail; "Додај во споредба" adds and removes as before. On a 720x1280 screen the values wrap to two
rows; at font scale 1.5 the logo moves above the values and nothing is cut off.

## Change 7 – Compare screen redesign + saved offers (17.12.2026)

The offers compared in the app, checked with POST `/loan` and `/deposit` (body `{}`) and on sporedi.nbrm.mk with
the same filters, on 17.12.2026:

| Offer | API | sporedi.nbrm.mk | App |
|---|---|---|---|
| Стопанска, Потрошувачки-ненаменски, loan 62197 | Комбинирана, МКД, 1500000, 120 m, 5.5, totalCostRate 7.11 | Комбинирана, МКД, 120 месеци, Не: 1.500.000,00, 120, 5.5%, 7.11% | 5,50 %, СКТ 7,11 %, 1.500.000 ден., 120 месеци |
| Стопанска, Потрошувачки-ненаменски, loan 62196 | Комбинирана, МКД, 300000, 84 m, 5.5, totalCostRate 7.7 | Комбинирана, МКД, 84 месеци, Не: 300.000,00, 84, 5.5%, 7.7% | 5,50 %, СКТ 7,70 %, 300.000 ден., 84 месеци |
| ТТК, Потрошувачки-ненаменски, loan 62207 | Фиксна, МКД, 1500000, 95 m, 5.3, totalCostRate 5.52 | Фиксна, МКД, 95 месеци, Не: 1.500.000,00, 95, 5.3%, 5.52% | 5,30 %, СКТ 5,52 %, 1.500.000 ден., 95 месеци |
| Штедилница Можности, deposit 120294 | Фиксна, МКД, 1000, 25 m, 4 | Фиксна, МКД, 25 месеци: 1.000,00, 25, 4.00% | 4,00 %, 25 месеци, 1.000 ден. |
| ТТК, deposit 120235 | Фиксна, МКД, 3000, 25 m, 3.9 | Фиксна, МКД, 25 месеци: 3.000,00, 25, 3.90% | 3,90 %, 25 месеци, 3.000 ден. |

All rows on the website show "Ажурирано на 17.12.2026 10:00:18", the same as `timestamp`.

Checked on the Android 16 emulator (Expo Go):
- The bank sheet lists logos and offer counts for the chosen category, and the search box filters the banks.
- An offer that is already in another slot is disabled ("Веќе избрана").
- Two slots, then a third, fill and compare. "Само разлики" hides identical rows; × empties a slot.
- Switching between loans and deposits with offers chosen asks before starting a new comparison.
- "Зачувани понуди" in the dropdown shows the count and opens the saved list directly. With no saved offers of that kind
  it shows "Немате зачувани понуди" instead of the sheet.
- A deposit was saved from a list card. Expo Go was force-stopped and opened again: the heart was still on and the
  dropdown showed "Зачувани понуди, 1".

Saved offers are stored only on the device (AsyncStorage key `sporedi.saved.v1`). An offer that is no longer in the
live data is shown as no longer available, with a button to remove it, instead of its old numbers.

## Change 8 – Unify offer card design (17.12.2026)

Cards checked against POST `/loan` and `/deposit` (body `{}`) and against sporedi.nbrm.mk with the same filters on
17.12.2026:

| Card | API | sporedi.nbrm.mk | App card |
|---|---|---|---|
| АЛТА банка, Потрошувачки-наменски, loan 62316 | Фиксна, ЕУР, 4000, 48 m, nominal 0, totalCostRate 0.28 | Фиксна, ЕУР, 48 месеци, Не: 4.000,00, 48, 0%, 0.28% | СКТ 0,28 %, 0,00 %, 4.000 ЕУР, Фиксна камата · До 48 месеци |
| АЛТА банка, Потрошувачки-ненаменски, loan 62318 | Фиксна, МКД, 50000000, 360 m, nominal 1, totalCostRate 1.11 | – | СКТ 1,11 %, 1,00 %, 50.000.000 ден., Фиксна камата · До 360 месеци |
| М Банка, term deposit 120305 | Фиксна, МКД, 60000, 12 m, 3.1 | МКД, 12 месеци, Фиксна: 60.000,00, 12, 3.10% | 3,10 %, 12 месеци, 60.000 ден., Фиксна камата · Податоци од 17.12.2026 |
| ТТК Банка, term deposit 120234 | Фиксна, МКД, 3000, 15 m, 3.6 | МКД, 15 месеци, Фиксна: 3.000,00, 15, 3.60% | 3,60 %, 15 месеци, 3.000 ден., Фиксна камата · Податоци од 17.12.2026 |

The two АЛТА 0,28 % cards that look the same are loans 62316 and 62317; they differ only in where the salary is
paid ("Банката" / "Друга банка"), which the card does not show.

Checked on the Android 16 emulator (Expo Go), with the same card in every place:
- Saving and unsaving work from the loan list, the deposit list, the compare picker, the saved-offers list, the offer
  detail, reverse search, the savings calculator and the offer picker of the offer analysis.
- In the compare picker, an offer already in another slot is greyed out with "Веќе избрана".
- 720x1280 screen: the three values stay in one row. Font scale 1.5: the values stack under each other and the heart
  can still be tapped.
- After force-stopping and reopening Expo Go, the saved loan still shows the filled heart.

## Change 9 – Full bank names in filters (17.12.2026)

Places that showed the short bank name (`shortName` from `/bank`) as text, all changed to the full name:
- loan and deposit filters, "Финансиска институција" chips (`src/offers/BankChoices.tsx`), now `description` from `/bank`;
- compare slots under the logo (`src/compare/CompareSlots.tsx`);
- compare headline and row columns, and the rate-change notices under the calculator (`src/app/(tabs)/compare.tsx`).

Offers from `/loan` and `/deposit` carry no bankId; their `bankDescription` is the same full name as `description` from
`/bank` for all 14 institutions, so the offer's own value is shown. Short names are still used inside the logo fallback
circle and for matching search text and map places; they are not shown as labels anywhere else. The compare bank
picker, offer cards, offer detail and the map filter already showed full names.

Checked on the Android 16 emulator at 720x1280 with font scale 1.5: the filter chips wrap long names onto two lines; the
compare slots switch to one row per offer when they would be narrower than 130 dp or at large text, so names are not
broken inside words; the headline values stay on one line under names of different length.

## Change 10 – "Зачувани понуди" screen (17.12.2026)

New menu item "Зачувани понуди" (More tab and the tools on the home screen). It reads the same on-device store as the
hearts (`sporedi.saved.v1`); each saved entry now also keeps the time it was saved. Entries saved before this change
have no time; they keep their saved order and go last when sorting by date saved.

Every number on the screen comes from the current `/loan` and `/deposit` responses. An entry is shown as
"Понудата повеќе не е достапна", with only its bank and category and a remove button, when the offer is missing from a
response that loaded. While the data is loading or could not be loaded at all, no entry is marked as missing.

Unit tests (`__tests__/savedOffers.test.ts`, real fixtures): save time and storage round trip, numbers taken from the
current data, the no-longer-available case, filters by kind, category and bank, bank and category options, and sorting
by СКТ, nominal rate, amount and date saved.

Checked on the Android 16 emulator at 720x1280 with font scale 1.5:
- four saved offers listed with "Број на понуди: 4";
- the deposit filter leaves 1, and the bank filter lists only the four banks with saved offers, by full name;
- sorting by СКТ ascending gives АЛТА 0,28 %, УНИ 1,70 %, Стопанска 7,11 %, then the deposit, which has no СКТ;
- the heart removes an offer (count 3), and tapping a card opens the offer detail;
- with nothing saved, the screen shows "Немате зачувани понуди" and the hint about the heart.

## Change 11 – Saved comparisons + export (17.12.2026)

Libraries, installed with `npx expo install` for SDK 58: expo-print ~58.0.9, expo-sharing ~58.0.24 (config plugin added to
`app.json`), expo-file-system ~58.0.18 (its `legacy` entry, for StorageAccessFramework). SheetJS 0.20.3 from the
official source `https://cdn.sheetjs.com/xlsx-0.20.3/xlsx-0.20.3.tgz` (not the outdated npm `xlsx`). `npm audit`: 22
moderate, 0 high, 0 critical; none in the new libraries. The lockfile of the previous commit gives the same 22: jest
tooling (`babel-plugin-istanbul`, `test-exclude`, `glob`, `minimatch`) and `minimatch` under `@expo/fingerprint`.

A saved comparison (`sporedi.comparisons.v1`, on the device only) keeps the full offers as they were shown, the time
of saving and a name. Opening it builds the rows again from the current `/loan` or `/deposit` data. A value that is
different from the saved one is marked "Променето од зачувувањето" and shows the current value with its data date next
to the saved value with the time of saving. The "Датум на податоците" row is not marked, because NBRM refreshes it every
day. An offer missing from the current data is named in a notice, and its cells show only the saved value, labelled as
saved.

Export (from the compare screen and from a saved comparison): the same table in all formats, one row per field and one
column per offer, with the title, the export time, the save time for saved comparisons, the data date row, the source
"Извор: sporedi.nbrm.mk, Народна банка на Република Северна Македонија" and the note that the bank's final offer may
differ. PDF from HTML with expo-print, with the NBRM colours as a header band (no logo); XLSX with SheetJS; CSV in
UTF-8 with BOM. "Сподели или зачувај" opens the system share sheet; on Android "Зачувај во папка" writes into a folder
the user picks (Storage Access Framework). Android does not allow the Download folder itself, so the hint asks for a
folder inside it.

Unit tests (`__tests__/comparisons.test.ts`, real fixtures): save rules (2–3 offers, one kind), add, rename, delete and
the storage round trip, change detection, an offer that is no longer published, and that the table, CSV, XLSX (read
back with SheetJS) and the PDF page contain exactly the compared values, source and note.

Checked on the Android 16 emulator in Expo Go, comparing Штедилница Можности and ТТК Банка (term deposits, МКД):
- "Зачувај споредба" saved it; "Извези" → PDF opened the share sheet with the PDF.
- "Зачувај во папка" saved PDF, XLSX and CSV into Download/Sporedi. The PDF opened on the emulator in the system viewer
  with correct Cyrillic. The XLSX (read back with SheetJS) and the CSV have the same rows. There is no spreadsheet app on
  the emulator.
- The values match sporedi.nbrm.mk (deposits, 25 месеци, 17.12.2026): Можности 1.000,00 МКД, 25, Фиксна, 4.00%; ТТК
  3.000,00 МКД, 25, Фиксна, 3.90%.
- In "Зачувани споредби", rename, open (all values unchanged), CSV export from the saved comparison (includes "Зачувано
  на 17.12.2026 19:28") and delete with confirmation all work.
- After force-stopping and reopening Expo Go, the saved comparison and the saved offer were still there.

## Change 15: Offer details screen with linked calculator (17.12.2026)

Changes 12 and 13 are not in the repository, so there is no housing-loan property/contribution split to reuse, and
"Спореди" uses the compare flow from Change 7.

The existing offer screens (`loan/[id]`, `deposit/[id]`) are the details screen. The lists open them by the offer's own
id (`loanId` / `depozitId`), never by bank and type. The bank logo comes from the existing `/bank` linking. All fields
come from the existing API mappers; no promotion flag or fixed-rate period is derived.

Loan offers have an embedded calculator ("Пресметај месечна рата"):
- Both fields start empty. One field filled asks for the other. 0 % is accepted. A non-numeric or zero amount/term, an
  amount above `maxAmount`, a term above `deadlineMonths` or a missing nominal rate shows an error and disables
  "Примени".
- The installment comes from `summarizeLoan` in `src/finance/loan.ts`, the same function the standalone calculator uses.
- "Назад" (or closing the sheet) discards the draft. "Примени" stores the result in memory under the offer id, with
  its currency and rate. Another offer, or the same id with a different currency or rate, shows nothing.
- Variable and combined rates are labelled "Почетна месечна рата (индикативна)" with a note that this is not a promise
  for the whole term, plus the existing "Ратата ќе се промени..." notice with quoted sentences.
- "Исчисти" clears only this offer's calculation.

"Зачувај понуда", "Додај во споредба" and "Извези PDF" reuse the saved-offers store, the compare provider and the
Change 11 PDF export (one offer, plus the applied calculation if there is one). PDF table cells now wrap long text
and URLs. Deposits keep the link to the savings calculator.

Unit tests (`__tests__/offerCalculation.test.ts`, real fixture rows): empty fields, one field, invalid input, amount
and term over the limit, missing rate, the reference values (300000/5,5 %/84 → 4311.01; 1500000/5,5 %/120 → 16278.94),
0 % (АЛТА, 4000/48 → 83.33), ТТК 3,30 % ЕУР 120.000/240 → 683.68 (≈ 684, checked separately in Python), the same
result as the standalone function, back without applying, two Стопанска offers of the same type not sharing numbers,
clearing one offer, and the one-offer export.

Checked on the Android 16 emulator in Expo Go (live data, ids of 17.12.2026):
- From the loans list, tapping АЛТА opened its details. The 0 % offer gave 83,33 ЕУР for 4000/48. 5000 showed "Износот е
  поголем..." and 60 months showed "Рокот е подолг..." with "Примени" disabled. "Назад" discarded the draft and the sheet
  reopened empty.
- ТТК 62224: 120.000 ЕУР / 240 → "Почетна месечна рата (индикативна)" 683,68 ЕУР, total 164.083,77. The standalone
  calculator with the same offer and inputs shows 683,68 / 164.083,77. ТТК 62218 (same bank) opened with an empty
  calculator; returning to 62224 still showed the applied result.
- From the details screen: save (heart turned to "Зачувана понуда"), compare (the different-kind dialog, then two loans
  in the compare tab), and PDF to Download/Sporedi. The PDF has correct Cyrillic, all offer fields and the calculation
  rows.
- Narrow screen (720×1280, density 320) at font scale 1.5: Стопанска 62196 300.000/84 → 4.311,01 ден., total
  362.125,07, interest 62.125,07. Nothing is cut off; the hero title wraps after the hyphen.
- API and sporedi.nbrm.mk match (17.12.2026):
  - ТТК: 300.000 ЕУР, 240, 3.3 %, СКТ 3.48 %
  - Стопанска: 300.000 МКД, 84, 5.5 %, 7.7 %, "Потоа променлива стапка 8.55%"
  - АЛТА: 4.000 ЕУР, 48, 0 %, 0.28 %

## Change 16: Restyle offer details screens (17.12.2026)

Loan and deposit details now use the white layout from `docs/design/LoanDetails/details-*.png`. The data, calculator
rules, id matching and formulas are unchanged from Change 15.

Layout:
- Top bar: "‹ Кредити" / "‹ Депозити", share (the Change 11 PDF export) and the heart (the saved-offers store). The stack
  header is hidden on these two routes.
- Header: logo from the `/bank` linking, full bank name and offer type.
- Calculation card, then "Финансиски услови":
  - Loans: СКТ and nominal rate with info icons that open the glossary, then Најголем износ, Максимален рок and Тип на
    камата.
  - Deposits: nominal rate and term, then minimum amount, currency and interest type.
- Two collapsible sections:
  - "Услови за кредитот" / "Услови за депозитот". A missing value shows "Нема наведени информации".
  - "Дополнителни информации": the quoted `additionalData` and "Анализа на понуда".
- "Ажурирано на", and the source note.
- Sticky "Додај во споредба" / "Во споредба" button, using the existing compare rules.
- "Посети ја страницата на банката", shown only when the offer link is HTTPS and on a domain the bank lists in `/bank`
  (`baseUrl`, `loanUrl`, `depositUrl`, with or without "www."). On 17.12.2026 this hides the ЦКБ `shorturl.at` links
  and four deposits whose `urlDeposit` holds a product name instead of a link.

Interest type note: only sentences from `additionalData` that state a fixed period ("првите 5 години") are shown,
quoted literally, when the existing X-ray rate-period detection finds one. Nothing is worked out from the maximum term.

Deposit estimate ("Пресметај проценета камата" → "Проценета камата"): the CLAUDE.md simple-interest formula. A number is
shown only for a term deposit with a fixed rate, a nominal rate and a term. When interest is paid up front, the
"антиципативна исплата" sentence is quoted. Sight, variable/combined, missing data and up-front interest show the
reason instead. The amount must be at least the offer's minimum. The result is labelled as gross.

Removed: the navy hero layout (`OfferDetail.tsx`), `CompareToggle`, the labelled save toggle, the `paymentLabel` prop
added in Change 15, and six texts nothing uses any more.

Unit tests (`__tests__/offerDetails.test.ts`, real fixture rows):
- Deposit estimate rules and the reference value 100.000 @ 2,3 % / 36 m → 6.900,00.
- Back, switching offers and clearing.
- The deposit export.
- The bank link check: accepted links, `shorturl.at`, plain HTTP, look-alike hosts, user-info.
- The quoted interest type note.

Checked on the Android 16 emulator in Expo Go (live data, ids of 17.12.2026):
- **АЛТА 62316 (0 %):** layout as in the reference, the 0 % notice, СКТ 0,28 %.
- **ТТК 62224:**
  - No calculation. Entering 120000 and tapping "20 год." fills 240 and gives 683,68 ЕУР, then it was applied.
  - The info icon shows total 164.083,77 and interest 44.083,77, the notes, and the quoted later-rate sentence.
  - Change → 100000 + "Назад" kept 120.000. Change → 100000 + "Примени" gave 569,74. "Исчисти" restored the empty
    card.
  - Both sections expanded. X-ray opened. Compare toggled. The deposit gave the different-kind dialog.
  - The share icon saved a PDF with the calculation rows and Cyrillic.
  - The bank link opened Chrome.
- **Deposits:**
  - Комерцијална 96109: 500 → "Износот е помал од минималниот...". 100.000 → 600,00 ден. (gross 100.600,00). Then
    applied, back without applying, clear, and PDF export.
  - ФУЛМ 120272 (variable), АЛТА 120374 (sight, minimum "Нема податок") and Стопанска 120232 (up-front interest,
    quoted; link hidden) show the reason and no number.
- **720×1280 at font scale 1.5:** the bank name and type wrap after the hyphen, metrics and rows stack, nothing is cut
  off, and the last content scrolls fully above the sticky footer.
- **sporedi.nbrm.mk vs the app (17.12.2026):**
  - Loans:
    - ТТК: 300.000 ЕУР, 240, 3.3 %, 3.48 %
    - Стопанска: 300.000 МКД, 84, 5.5 %, 7.7 %
    - АЛТА: 4.000 ЕУР, 48, 0 %, 0.28 %
  - Deposits:
    - Комерцијална: 1.000 МКД, 12, Фиксна, 0.60 %
    - Стопанска: 300.000 МКД, 25, Фиксна, 3.70 %, "антиципативна исплата"
    - ФУЛМ: 2.000 МКД, 1, Варијабилна, 0.45 %

## Change 12: Saved comparisons and compare table (17.12.2026)

Checked against what Change 11 already provided:
- "Зачувај споредба" already created a new entry each time, with the time in the id. Two saves in the same millisecond
  could still share an id and replace each other. `addComparison` now makes the id unique and never removes an
  earlier comparison. The compare screen links to the id that was actually stored.
- "Зачувани споредби" already listed the offers compared and the save date, with open, rename and delete. The list is
  now sorted by save date, newest first, instead of relying on storage order.
- Opening a comparison already used live data and marked changed values. That is unchanged.
- New: "Зачувај ги сите понуди" on an opened comparison. It adds each offer (the current data, or the saved snapshot if
  the offer is gone) to the existing saved-offers store and skips offers already saved. A notice says how many were
  added and how many were already saved.

Table styling (compare screen, opened saved comparison and PDF):
- Row headings are navy `#0D3D73` in Montserrat SemiBold; values are regular `#1A2342`. Contrast on white is above
  10:1 for both.
- A thin `#AEA35F` line (the palette's goldOlive) separates rows and offer columns. It replaces `#EBEFF5`, which was
  almost invisible on white.
- The lowest value (compare screen) and changed values (saved comparison) stay bold, as set in Changes 7 and 11.

Unit tests (`__tests__/comparisons.test.ts`): three saves of the same comparison keep three entries with distinct ids,
newest-first order, save-all with skipping and the confirmation text, and the PDF table style.

As requested, this step was checked with tsc, jest and lint only. The emulator, large-text and sporedi.nbrm.mk checks
are left for the final full test.

## Change 13: Loans and deposits screens redesign (17.12.2026)

Data loading: a POST with an empty body to `loan` and `deposit` returns every row in one response (checked live on
17.12.2026: 165 loans, 364 deposits). This is the request the app already makes, so all filtering runs on the full
data set.

Loans screen: a currency switch built from the currencies in the data (МКД and ЕУР first, then УСД, because one loan and 26
deposits are in USD and would otherwise be hidden). There is also a category picker with "Сите кредити", the loan types from
`/loanType` and "♡ Зачувани" (the existing saved-offers store), and a filter sheet with term, rate type, banks (full names),
income, secured and currency clause. The filter button shows the count, and each active filter has a removable chip.
- The amount field is used for all loan types except "Станбени". For "Станбени" there are two fields, property value and own
  contribution, and the screen shows "Потребен кредит" (value minus contribution) and the contribution percent. Only the
  calculation is shown, with no wording about eligibility.
- Below the fields are "Прикажи понуди" with a clear button, and "Понуди" with "Подреди": lowest СКТ, lowest nominal rate or
  longest term.

Deposits screen: the same switch, "Сите депозити" or "♡ Зачувани", and a filter sheet with rate type and banks. The amount
field and the term picker are side by side. The terms come from `/depositDeadlineMonths`, and "По видување" is offered
only when a deposit in that currency has `isSightDeposit = true`.
- The list has paging with "Прикажи уште понуди" (20 at a time) and sorting: highest rate, lowest minimum or shortest term.
- "Проценета камата" uses the CLAUDE.md simple-interest formula through the existing deposit calculation. It is shown
  only after "Прикажи понуди", with an amount and an exact term equal to the offer's term, for a fixed rate, at or
  above the minimum, and not for interest paid in advance. Its info button explains the formula and shows the gross
  interest and payout.
- The minimum amount is the API field `maxAmount`, as the app has mapped it since Step 3.
- There are no example offers. With no data the existing loading, error and empty states are shown.

Rules applied:
- Amounts are compared only within the selected currency. Unknown values never match a filter value, including
  false. Offers with an unknown maximum or minimum amount are excluded only when an amount is applied.
- Promotion: the API has no promotion field. "промо" appears only inside the free text `additionalData` (6 loans and
  27 deposits in the saved fixtures), which is not a verifiable flag. The "Промо" badge and the "Промотивни понуди"
  category were left out.
- Labels say "СКТ". Offer taps open `/loan/[id]` and `/deposit/[id]` as before.

Unit tests (`__tests__/offerLists.test.ts`, 27 tests): each filter against the real fixtures, null handling, the
currency rule, the category and saved filters, the term list, sorting with unknown values last, the housing-loan
calculation, and the deposit estimate with the CLAUDE.md reference values (7800.00, 1100.00, 37.50) and every case
where no number may be shown.

As requested, this step was checked with tsc, jest and lint only. The emulator, the large-text check and the
sporedi.nbrm.mk checks, including the new check of the deposit minimum, are left for the final full test.

## Change 17: Carry the entered amount into offer details (17.12.2026)

When an offer is tapped on the loans or deposits list, the list hands what was entered there to the existing
`OfferCalculationsProvider` for that offer id. Opening from the list replaces any earlier calculation for that offer
with the list's values. The list's own state is not touched, so editing or clearing on the details screen does not
change it.

What is carried:
- Loans:
  - The entered amount. For "Станбени" this is the calculated loan amount (property value minus own contribution),
    passed as is and never subtracted again.
  - The filter term in months, if one is set.
- Deposits: the entered amount, plus the chosen term, which must equal the offer's term.

When nothing is carried:
- The list currency differs from the offer currency. There is no conversion.
- No amount was entered. A term alone is not carried.

What the details screen shows:
- Amount and term both carried and within the offer's limits: the installment is applied right away, using the same
  `checkCalculation` / `summarizeLoan` as the standalone calculator.
- Only the amount carried: the card shows the amount and "Внесете го и рокот на отплата." The term is never filled in.
- Amount or term above the offer's limits: the card keeps the values and shows the existing error. The calculation is
  blocked until it is edited.
- Deposits: the estimate is applied right away when the CLAUDE.md conditions hold (fixed rate, the offer's exact term,
  simple interest, not paid in advance). An amount below the minimum is kept with the existing error.

Unit tests (`__tests__/carryCalculation.test.ts`, 15 tests) cover every case above with real fixture offers. This
includes ТТК 61894 at 120.000 EUR, 240 months and 3,30 %, which gives 683,68 EUR (about 684), identical to the
standalone calculation. They also cover the housing amount, the currency mismatch, the CLAUDE.md deposit reference
value 7800.00 and the deposit cases with no estimate.

Checks: tsc, jest (294 tests) and lint passed.

One emulator check (Pixel 8, Android):
- Steps: loans list, ЕУР, 120000 entered, term filter 240 (38 offers), then tapped ТТК Банка "Станбени" 3,30 %
  without pressing "Прикажи понуди".
- Result: the details opened with "Проценета почетна месечна рата 683,68 ЕУР", 120.000 ЕУР and 240 месеци.
- Going back kept the amount, the term chip and the scroll position.

## Change 17: Automatic filtering by amount and term (18.12.2026)

The step number repeats the earlier "Change 17: Carry the entered amount into offer details" (`fe9e7f1`). The title
was used as given.

Loans list:
- "Рок на отплата (месеци)" now sits next to "Износ на кредитот". It was removed from the Filters sheet, its chip
  and the filter count.
- For "Станбени", the property value and own contribution stay side by side, followed by "Потребен кредит". The term
  field is on its own row below them.
- Both fields are optional. Each has its own X and a numeric keyboard, and the amount shows thousands separators.

Both lists:
- "Прикажи понуди" under the fields is gone. The list filters by itself 400 ms after typing stops
  (`useDebouncedValue`). The count reads "Пронајдени N понуди", and the existing empty state is shown when nothing
  matches.
- Amount filter: maximum amount ≥ entered amount, only in the selected currency, with no conversion. Unknown values
  are hidden only while an amount is entered.
- Term filter: maximum term ≥ entered months. Unknown values are hidden only while a term is entered. An invalid term
  (0 or over 600) shows an error and does not filter.
- For housing loans, the calculated amount (value minus contribution) is used.
- The Filters sheet keeps its apply button, now labelled "Прикажи понуди (N)". The other filters and sorting are
  unchanged.

Deposits list:
- The amount filters automatically. The term picker still uses `/depositDeadlineMonths`, and the clear X for both
  fields stays.
- The estimated interest on the cards appears once an amount and an exact term are set.

Carrying into details: unchanged from the earlier Change 17. The lists now pass the values in the fields, and the
term comes from the new term field.

Unit tests:
- `offerLists.test.ts` covers the amount filter, the term filter, both together, both empty, unknown values, the
  currency rule, the term field parsing and the housing amount.
- `carryCalculation.test.ts` covers every details case, including 120.000 EUR, 240 months, 3,30 % → 683,68 EUR.

Checks: tsc, jest (297 tests) and lint passed.

Emulator (Pixel 8):
- Loans list in ЕУР showed "Пронајдени 47 понуди". Typing 120000 with no button changed it to 35, and typing 240
  changed it to 32.
- Tapping ТТК Банка "Станбени" 3,30 % opened the details with "683,68 ЕУР", 120.000 ЕУР and 240 месеци already
  shown.
- Going back kept 120.000, 240 and the 32 offers.

## Change 18: Economic indicators and inflation (18.12.2026)

New menu item "Економски показатели" (EN "Economic indicators"). It is built from the reference
`EconomicIndicators-NBRM.zip` (found on the Desktop, not in `docs/design/`) and adapted to:
- our colours, Montserrat, AppIcon, stack header and MK/EN texts
- `react-native-svg` 15.16.0, added with `npx expo install`, since it was not in the project

The price categories stay hidden: there is no NBRM source for them, so they are never filled with 0 or another
source.

Every value in the snapshot was checked against the official source on 18.12.2026:

| Value | Source | App | Source value | Result |
|---|---|---|---|---|
| Inflation Q4 2025 (end of period, y/y) | Osnovni_makroek_indikatori_mak.xlsx, sheet MKD, row 11, BP | 4,2079580099588 | 4,2079580099588 | match |
| Inflation Q1 2026 | row 11, BR | 3,7 | 3,7 | match |
| Inflation Q2 2026 | row 11, BS | 4,6 | 4,6 | match |
| Inflation Q3 2026 | row 11, BT | 2,5 | 2,5 | match |
| Annual average 2020 | row 15, AR | 1,2 | 1,2 | match |
| Annual average 2021 | row 15, AW | 3,2 | 3,2 | match |
| Annual average 2022 | row 15, BB | 14,2 | 14,2 | match |
| Annual average 2023 | row 15, BG | 9,4 | 9,4 | match |
| Annual average 2024 | row 15, BL | 3,5 | 3,5 | match |
| Annual average 2025 | row 15, BQ | 4,1 | 4,1 | match |
| Projection 2026 | Makroekonomski_proekcii_noemvri_2026.pdf, page 1 | 3,6 | "се очекува да изнесува 3,6% (4% во април)" | match |
| Projection 2027 | same | 3,4 | "3,4% во 2027 година" | match |
| Projection 2028 | same | 2,2 | "2,2% во 2028 година" | match |
| Projection 2029 | same | 2,0 | "просек од 2% во 2029 година" | match |
| Base rate | nbrm.mk home page | 4,25 | "Благајнички записи 4,25 %" | match |
| NBStat Aug 2026 (total loans/deposits, new loans/deposits) | NBStat API, tables 1 and 2 | 4,67 / 2,18 / 4,70 / 2,72 | same | match |
| NBStat Sep 2026 | same | 4,68 / 2,19 / 4,94 / 2,70 | same | match |
| NBStat Oct 2026 | same | 4,67 / 2,23 / 4,65 / 3,11 | same | match |

The page 1 text was read from a rendered image, because the PDF's Cyrillic font has no text layer. In addition to
the last 3 months, all 60 NBStat months (Nov 2021 – Oct 2026, four series) matched the snapshot exactly. No value had
to be changed.

NBStat live loading:
- The reference adapter failed against the real API: the month column has type `t`, and the adapter accepted only
  `d`.
- With that fixed (`src/economy/nbstatApi.ts`), the JSON request works, so the app loads NBStat live through TanStack
  Query. The last good answer is cached on the device.
- If NBStat fails, the app shows the dated, verified snapshot with "Зачувани објавени податоци". There is no fallback
  to any other source.
- The real metadata and data responses of both tables are saved in `__tests__/fixtures/nbstat*.json`.

Each section shows "Извор: НБРМ, …, состојба на …". The projections are labelled "Проекција" and come with "Ова се
проекции, а не гаранции".

Unit tests (`__tests__/economy.test.ts`, 12 tests):
- the snapshot values above
- 60 continuous months
- the adapter run against the saved NBStat fixtures, giving exactly the snapshot
- month-label parsing and rejection of broken series
- the inflation calculator: 1.000 ден., 2026 → 2029 gives 1.077,9, which rounds to 1.078
- no invented years

Checks: tsc, jest and lint passed.

Emulator (Pixel 8):
- The screen opened from "Повеќе" and showed 2,5 % for Q3 2026, −2,1 п.п. against Q2, and the projections
  3,6 / 3,4 / 2,2 / 2,0 %.
- The inflation calculator showed 1.000 ден. (2026) → 1.034 → 1.057 → 1.078 ден. (2029).
- On "Каматни стапки", the note read "Вчитано од НБСтат: 18.12.2026 00:11", so the live load worked.
- The 12-month range showed ноември 2025 – октомври 2026, and 5 years showed ноември 2021 – октомври 2026.
- Base rate 4,25 %.

## Change 19: One calculator with reverse search (18.12.2026)

The reference images `docs/design/calculator-loan.png` and `calculator-deposit.png` were not in the repository,
so the screen uses a simple layout built from the existing components.

Unit tests (`__tests__/calculator.test.ts`, 27 tests):
- loan payment with a typed rate, all four CLAUDE.md reference rows (300.000 / 5,5 % / 84 → 4.311,01;
  362.125,07; 62.125,07, and the other three)
- the same 4.311,01 for the real 5,5 % offer 61867 through the same check the offer details screen uses
- reverse: 5.000 / 5,5 % / 84 → 347.946,08 for a typed rate and for offer 61867; the payment round-trips to 5.000,00
- term over the offer maximum and single-payment loans are refused
- deposit: 100.000 @ 2,6 % / 36 → 7.800,00; 100.000 @ 1,1 % / 12 → 1.100,00; 50.000 @ 0,3 % / 3 → 37,50
- deposit inverse P = I / (a/100 · months/12): the same three rows backwards, plus four round trips through the
  simple-interest formula; 0 % gives no result
- only fixed-rate offers with the exact term are calculated; minimum amounts are marked
- the "Мојот буџет" link opens `/calculator` on the loan tab in borrow mode with the leftover amount in denars;
  the old routes map to the same screen; the menu has one calculator item

Checks: tsc, jest (335 tests) and lint passed.

Emulator (Pixel 8):
- Кредитен, "Колку ќе плаќам?": 5,5 %, 300000, 84 showed 4.311,01 ден., 362.125,07 ден., 62.125,07 ден., "7 години".
- Кредитен, "Колку можам да позајмам?", opened through the old `/reverse-search?payment=5000,00&currency=МКД` route:
  the payment field was 5000,00, borrow mode was selected; with 5,5 % and 84 the result was 347.946,08 ден.
  and the list showed 81 real offers.
- Депозитен, "Колку ќе заработам?": 2,6 %, 100000, 36 showed 7.800,00 ден. and 107.800,00 ден.
- Депозитен, "Колку треба да вложам?": 7800 at 2,6 % / 36 showed 100.000,00 ден. Choosing the 4,00 % fixed offer
  of Штедилница Можности from the list showed 65.000,00 ден. (7.800 / 0,12), the lock with
  "Каматата не се менува", and the Зачувај / Спореди buttons.
