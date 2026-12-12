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
