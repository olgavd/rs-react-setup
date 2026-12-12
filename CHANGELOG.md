# Decision log — Weather Dashboard (Task 1)

## Session 1 — Project Setup & Architecture Decisions

### Decisions

- **State management (`useReducer` vs `useState`):** Chose `useReducer` for managing the `savedLocations` list because each location has its own independent fetch lifecycle (`idle` → `loading` → `success` / `error`). A pure reducer function also makes state transitions predictable and easy to unit-test.
