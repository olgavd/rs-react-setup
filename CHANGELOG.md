# Decision log — Weather Dashboard (Task 1)

## Session 1 — Project Setup & Architecture Decisions

### Decisions

- **State management (`useReducer` vs `useState`):** Chose `useReducer` for managing the `savedLocations` list because each location has its own independent fetch lifecycle (`idle` → `loading` → `success` / `error`). A pure reducer function also makes state transitions predictable and easy to unit-test.

## Session 2 — Data Typing & API Layer

### Done

- Created `src/types/weather.ts` with strict TypeScript interfaces for domain models (`SavedLocation`, `WeatherData`), Open-Meteo API responses, and reducer actions without using `any`.
- Implemented `src/api/weatherApi.ts` with `searchCity`, `fetchCurrentWeather`, and `fetchWeatherByCity` to fetch coordinates and current weather from Open-Meteo.

### Decisions

- **Network layer isolation:** Extracted `fetch` requests out of UI components into a dedicated `weatherApi.ts` service. This follows the Single Responsibility Principle (SRP) and makes network calls easy to mock in unit tests.
- **`AbortSignal` support:** Added an optional `signal?: AbortSignal` parameter to all API functions so `useEffect` can cleanly cancel stale requests during rapid re-searches or component unmount.
- **Storing temperature in Celsius (`tempC`):** Weather data is always requested and cached in Celsius to match the required `SavedLocation` shape, while conversion to Fahrenheit (`imperial`) will be handled at render time.

## Session 3 — Custom Hook & Locations Reducer

### Done

- Implemented reusable generic `useLocalStorage<T>` hook in `src/hooks/useLocalStorage.ts` with safe JSON serialization and error fallback.
- Created pure `locationsReducer` in `src/reducers/locationsReducer.ts` handling `ADD_LOCATION`, `REMOVE_LOCATION`, `FETCH_START`, `FETCH_SUCCESS`, and `FETCH_ERROR`.

### Decisions

- **Custom hook extraction (`useLocalStorage`):** Extracted `localStorage` read/write logic into a generic custom hook rather than keeping it inline in `App`. This decouples persistence from UI rendering, prevents state initialization bugs on reload, and enables isolated hook testing.

## Session 4 — UI Components & Error Boundary

### Done

- Created `src/utils/weatherFormat.ts` to format temperatures (`metric` / `imperial`) and map WMO weather codes to human-readable descriptions.
- Implemented `SearchBar`, `WeatherCard`, and `SavedLocations` functional components with accessible semantic markup (`<output>`, `role="alert"`, `aria-label`).
- Implemented class-based `ErrorBoundary` component in `src/components/ErrorBoundary.tsx` with error logging and state recovery (`Try again`).

### Decisions

- **UI decomposition:** Split the interface into focused presentational and form components (`SearchBar`, `WeatherCard`, `SavedLocations`) to avoid a monolithic "God component" and follow DRY/SRP principles.
- **Error Boundary placement & recovery:** Designed `ErrorBoundary` as a reusable wrapper with `getDerivedStateFromError` and `componentDidCatch` to isolate unexpected rendering crashes and allow users to reset the error state without reloading the entire page.

## Session 5 — App Integration, Effects & Cleanup

### Done

- Assembled the Weather Dashboard in `src/App.tsx`, connecting `SearchBar`, `WeatherCard`, `SavedLocations`, and `ErrorBoundary`.
- Extracted state and effect orchestration into `src/hooks/useWeatherDashboard.ts` (`useCurrentSearch` and `useSavedLocationsManager`) with `AbortController` cleanup for city searches and individual saved-location refetches.
- Connected `useReducer` state persistence with `useLocalStorage` and added a `CrashTrigger` button to demonstrate `ErrorBoundary` recovery.

### Decisions

- **Effect-driven fetching with cleanup:** Used request trigger objects (`searchRequest`, `refetchTarget`) inside `useEffect` with `AbortController` so rapid consecutive searches or component unmounts cancel in-flight requests and prevent race conditions or memory leaks.
- **Custom controller hook (`useWeatherDashboard`):** Separated search and saved-locations state orchestration from JSX rendering in `App.tsx` to keep components concise and readable.

## Session 6 — Bug Fixes, Unit & Integration Testing

### Done

- Fixed Open-Meteo geocoding and forecast endpoint URLs in `src/api/weatherApi.ts`.
- Added unit tests for `locationsReducer` (`src/reducers/locationsReducer.test.ts`) and `useLocalStorage` (`src/hooks/useLocalStorage.test.ts`).
- Replaced the starter smoke test in `src/App.test.tsx` with integration tests covering city search, unit conversion, error alerts, saved locations CRUD/refetch, and `ErrorBoundary` recovery with mocked `fetch`.

### Decisions

- **Behavior-driven testing:** Focused component tests on user-visible behavior (typing a city, selecting units, submitting the form, verifying loading indicators, weather results, error alerts, and saved list actions) via accessible roles and labels rather than testing internal component state.

## Session 7 — Unit Tests & Final Verification

### Done

- Added unit tests for `locationsReducer` (`src/reducers/locationsReducer.test.ts`) and `useLocalStorage` (`src/hooks/useLocalStorage.test.ts`).
- Verified `Oxlint`, `Oxfmt`, production build, and test coverage thresholds.

## Session 8 — Dark Theme, Table Layout & Deployment

### Done

- Added dark theme CSS styling in `src/App.css` and imported it into `src/App.tsx`.
- Converted `SavedLocations` from a card grid to a semantic HTML table (`<table>`, `<thead>`, `<tbody>`) with columns for city, weather, and actions.
- Deployed the application to GitHub Pages and verified production build and CI checks.

### Decisions

- **Plain CSS & semantic table:** Used custom CSS variables and a semantic `<table>` instead of third-party component libraries (forbidden by task rules) to keep bundle size small, improve tabular readability, and preserve accessible roles/labels in tests.
