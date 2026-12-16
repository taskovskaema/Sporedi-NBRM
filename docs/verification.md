# Verification log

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
