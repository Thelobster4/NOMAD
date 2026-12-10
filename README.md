# NOMAD — Global travel companion

**Explore anywhere. Manage everywhere.**

NOMAD is a mobile travel companion that combines worldwide destination discovery, travel budgeting, simple trip planning and traveller preferences. It is designed as a small, explainable React Native project: the features use local storage and a small number of public API requests rather than a backend or account system.

## Features

### Discover
- Browse a bundled catalogue of 249 country and territory entries.
- Search by destination, capital or currency code.
- Filter by geographic region.
- Open a destination details modal.
- Save and remove favourites.
- Use the bundled catalogue offline; optional live enrichment uses REST Countries v5.

### Wallet
- Set a total travel budget in EUR.
- Add and delete expenses in categories (Food, Stay, Transport, Other).
- See total spent, remaining balance and progress.
- View a reference rate from EUR to USD, GBP, JPY, CHF, CAD or AUD.
- Save the budget and expenses locally.

**Scope note:** this MVP tracks the budget in EUR. The currency panel is an informational reference-rate snapshot; it does not create foreign-currency accounts, execute payments or guarantee bank/card exchange rates.

### Journey
- Create a trip with a destination, departure date, return date and planned budget.
- Choose one of the destinations saved in Discover, or enter a free-text destination.
- View trip duration and planned budget.
- Delete a trip after confirmation.
- Save journeys locally.

### Profile
- Edit a display name and optional home base.
- Select up to three travel styles.
- View counts of saved destinations, trips and Wallet expenses.
- See a clear notice that this version stores data on the device and does not require an account.

## Technology

- Expo SDK 58
- React Native 0.88 / React 19.3
- JavaScript
- React Navigation 7 bottom tabs
- AsyncStorage for favourites, Wallet data, journeys and profile
- REST Countries API v5 (optional live destination enrichment; requires the user's own API key)
- Frankfurter API v2 (currency reference rate; no API key)

## Requirements

- Node.js 22.13 or newer (the project has also been run with Node.js 26).
- npm.
- Expo Go version compatible with the project's Expo SDK, or an Android emulator/iOS simulator.

## Run on Windows

Extract the `Nomad` folder, open PowerShell in that folder, then run:

```powershell
npm.cmd install
npx.cmd expo start
```

The project includes `react-native-screens` and `react-native-safe-area-context` in `package.json`. If Expo reports a native-module version mismatch, run `npx.cmd expo install react-native-screens react-native-safe-area-context` to align them with the installed SDK.

To clear Metro's cache:

```powershell
npx.cmd expo start --clear
```

The provided `setup.ps1` performs dependency installation and starts no server. Run it from PowerShell in the `Nomad` folder:

```powershell
.\setup.ps1
```

For macOS/Linux:

```bash
npm install
npx expo install
npx expo start
```

## APIs and data

### Frankfurter API v2
The Wallet calls `https://api.frankfurter.dev/v2/rate/{from}/{to}` when the selected target currency changes. No API key is required. The request has a 10-second timeout and the interface displays loading and error states. Rates are indicative reference rates only.

Documentation: https://frankfurter.dev/

### REST Countries API v5
Discover always has a bundled offline snapshot. To request live enrichment, create a key at https://restcountries.com/, copy `.env.example` to `.env`, and set:

```env
EXPO_PUBLIC_REST_COUNTRIES_API_KEY=YOUR_API_KEY
```

Restart Expo and clear the cache. REST Countries v5 requires a bearer token. Because `EXPO_PUBLIC_` values are included in a mobile application bundle, this key is suitable only for a classroom demonstration; a production app should proxy authenticated requests through a backend.

Documentation: https://restcountries.com/docs/countries

## Project structure

```text
Nomad/
├── App.js
├── app.json
├── package.json
├── setup.ps1
├── setup.sh
├── assets/
└── src/
    ├── components/
    │   ├── CountryCard.js
    │   ├── CountryDetailsModal.js
    │   ├── RegionFilter.js
    │   └── wallet/
    │       ├── CurrencyRateCard.js
    │       ├── ExpenseItem.js
    │       ├── WalletEntryModal.js
    │       └── WalletSummaryCard.js
    ├── data/
    │   └── countries.js
    ├── navigation/
    │   └── AppNavigator.js
    ├── screens/
    │   ├── ExploreScreen.js
    │   ├── WalletScreen.js
    │   ├── JourneyScreen.js
    │   └── ProfileScreen.js
    ├── services/
    │   ├── countriesApi.js
    │   ├── currencyApi.js
    │   ├── journeyStorage.js
    │   ├── profileStorage.js
    │   ├── storage.js
    │   └── walletStorage.js
    └── theme/
        ├── colors.js
        └── navigationTheme.js
```

## Course requirements checklist

| Course requirement | Where it is used |
|---|---|
| `useState` (at least 3) | Search, region, favourites, budget, expenses, trip form and profile editor |
| `useEffect` (at least 2) | Load local data, refresh API data and react to selected currency/focused tabs |
| `StyleSheet` | Styles on all screens and reusable components, including conditional styles |
| `Modal` | Country details, Wallet form, Journey form/details and Profile editor |
| `Pressable` | Favourites, navigation-related actions, form controls and trip actions |
| `FlatList` | Destination catalogue, expense list and journey list |
| API call | Frankfurter live rate request with loading, timeout and error handling; REST Countries is optional |
| At least 3 pages | Discover, Wallet, Journey and Profile |

Components are split into screens, reusable UI components and services. `App.js` only mounts the provider and navigator.

## Manual validation before submission

The user has reported successful manual tests for the Wallet (6/6), Journey (6/6) and Profile flows. Re-run these checks after importing this final-polish archive, because the keyboard and list performance code has been refined:

- Discover: search, region filter, open country details, save/remove favourites, offline fallback.
- Wallet: edit budget, add/delete expense, calculate remaining amount, reopen app to confirm persistence, switch currency and observe loading/error states.
- Journey: create a trip, choose a saved destination, validate date/duration, open details, delete a trip, reopen app to confirm persistence.
- Profile: edit name and home base, choose up to three travel styles, verify fourth choice is refused, reopen app to confirm persistence, check activity counters.
- Keyboard: open each text-entry modal on an iPhone and confirm every field and save button remains reachable.

## Screenshots to add

Before submitting, add 3–5 real screenshots captured from the running app to `screenshots/` (for example: Discover, Wallet, Journey, Profile and one modal). Do not use mockups as substitutes for screenshots of the working app.

### AI Use

ChatGPT was used as a development assistant to scaffold and refactor React Native screens and reusable components, create local data-storage services using AsyncStorage, and integrate the Frankfurter API for exchange-rate data.

The AI-assisted work followed the project structure defined by the developer and incorporated the modifications and design decisions requested throughout development. The developer remained responsible for defining the application concept, choosing its features and visual identity, testing the application, and reviewing the proposed changes.
