# НБРСМ Споредба

Mobile app for Android and iOS that compares loans and deposits for individuals, based on the data published by
the National Bank of the Republic of North Macedonia at https://sporedi.nbrm.mk/. The app reads the public API
and draws every screen itself; it does not embed the website. The interface is in Macedonian.

## Features

- Loans and deposits with the filters and sorting of the web tool, with offer details and a link to the bank.
- Comparison of two or three offers side by side.
- Loan calculator with a repayment plan, and savings calculator.
- Reverse search: from a monthly payment to the possible loan amount for each offer.
- Offer analysis built only from published fields and quoted sentences.
- NBRM middle exchange rates with a converter.
- Glossary with definitions from NBRM education brochures; underlined terms can be tapped.
- Map of banks and ATMs from OpenStreetMap, with the nearest places and directions.
- Stored data for use without a network, with the time of the last update.

## Setup

Requirements: Node.js 22.13 or 24.3 (or a later LTS version), npm, and Android Studio with an emulator or a phone with Expo Go. The iOS
simulator needs a Mac with Xcode.

```sh
npm install
npm start
```

Press `a` for Android or `i` for iOS. No keys are needed for development.

Checks:

```sh
npm run typecheck
npm test
npm run lint
npx expo-doctor
```

### Google Maps key (Android only)

Expo Go shows the map without a key. An installed Android app needs a key for "Maps SDK for Android", given as the
environment variable `GOOGLE_MAPS_API_KEY` during the build. Without it, the Android app shows the same places as a
list with distances and directions. iOS uses Apple Maps and needs no key. Restrict the key to the package
`mk.nbrm.sporedi` and the signing certificate, and never commit it.

## Architecture

Expo SDK 58, React Native, TypeScript in strict mode, expo-router and TanStack Query.

| Folder | Contents |
|---|---|
| `src/app` | Screens and navigation; each file is a route |
| `src/api` | Requests, mappers from API fields to app types, stored data |
| `src/offers` | Lists, filters, sorting and offer details |
| `src/compare` | Comparison selection and table |
| `src/finance` | Formulas, without any interface code |
| `src/calculators`, `src/reverse` | Calculators and reverse search |
| `src/analysis` | Offer analysis |
| `src/exchange` | Exchange rates and converter |
| `src/glossary` | Terms, definitions and sources |
| `src/places` | Map, bank matching and distances |
| `src/components`, `src/theme`, `src/format`, `src/text` | Shared interface parts, colours, formatting, sentences |
| `__tests__` | Unit tests; `fixtures` holds saved API responses |

Data flow: request, mapper, TanStack Query, screen. The last good answer of each request is saved on the device. It
is shown at once on the next launch while fresh data is loaded. Screens never use raw API fields.

## Data sources

| Source | Used for |
|---|---|
| `https://sporedi.nbrm.mk/to/api/public/` | Offers, banks, currencies, types and terms |
| `https://www.nbrm.mk/KLServiceNOV/GetExchangeRate` | Middle exchange rates |
| NBRM education brochures in `docs/sources` | Glossary definitions |
| OpenStreetMap through `https://overpass-api.de` | Banks and ATMs, © OpenStreetMap contributors |

Rules that the code follows:

- The app contains no offers, rates or amounts of its own. A missing value is shown as "Нема податок".
- A deposit's `maxAmount` is the minimum deposit, as the website labels it. A loan's `deadlineMonths` is the maximum term.
- `/bank` also returns staff e-mail addresses. The mapper drops them, so they are never shown or saved. NBRM may want
  to remove them from the public response.
- Places may be incomplete, and the map says so. For heavy public use, replace the public Overpass server with an NBRM
  dataset or an own server; the only place to change is `src/places/placesApi.ts`.

## Formulas

P is the principal, a the annual nominal rate in percent, r = a / 100 / 12, n the number of months.

| Result | Formula |
|---|---|
| Monthly payment | M = P · r / (1 − (1 + r)^−n); for r = 0, M = P / n |
| Total paid, total interest | M · n; M · n − P |
| Repayment plan | interest = balance · r; principal = M − interest |
| Possible loan for a payment | P = M · (1 − (1 + r)^−n) / r; for r = 0, P = M · n |
| Deposit interest | P · a / 100 · months / 12, gross |
| Currency conversion | MKD = amount · middle rate / units; other pairs go through MKD |

Amounts are rounded only for display. The total cost rate (ГСТ) is shown as published and never recalculated. For
combined and variable rates the payment uses the published initial rate, with a notice that it will change.

## Verification

The comparison of the app with the website and the API, the reference calculations and the known limits are in
[docs/verification.md](docs/verification.md). Terms without an NBRM definition are in
[docs/glossary-missing.md](docs/glossary-missing.md).

## Build

A free Expo account is needed for the cloud build.

1. `npx eas-cli login`
2. `npx eas-cli init`. The project uses `app.config.ts`, so if the command cannot save the project ID, copy it into
   `app.json` as `expo.extra.eas.projectId`.
3. Optional map key: `npx eas-cli env:create --name GOOGLE_MAPS_API_KEY --environment preview`, and the same for
   `production`.
4. `npx eas-cli build --platform android --profile preview` makes an APK that can be installed directly on a phone.

## Publishing in the stores

1. Create NBRM's own Expo, Google Play Console and Apple Developer organisation accounts.
2. Confirm the identifier `mk.nbrm.sporedi` in `app.json`. It cannot be changed after the first release.
3. Replace the images in `assets/images` if NBRM wants its official logo; the current icon is neutral.
4. Publish a privacy policy. The app has no accounts, analytics or advertising. The location is used on the device to
   find the nearest places. On Android, the map itself is provided by Google.
5. Raise `version` in `app.json` for each release. Build numbers are raised automatically.
6. `npx eas-cli build --platform all --profile production`
7. `npx eas-cli submit --platform android` and `npx eas-cli submit --platform ios`, then complete the store listings.
   Google Play requires the first upload of a new app to be made by hand in the Play Console.
