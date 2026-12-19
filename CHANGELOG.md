# Decision log — Character Catalog (Task 2)

## [Unreleased] - 2026-12-19

### Session 1: Initialization and Router Selection

- **Created a working branch** from `routing`.
- **Selected router:** `react-router` (declarative mode).
  - **Rationale:** Simple and clear configuration via JSX (`BrowserRouter`, `Routes`, `Route`), minimal boilerplate code, and convenient testing via `MemoryRouter`.
  - **Trade-offs:** URL parameters are returned as strings and require explicit type conversion, unlike the strict typing in TanStack Router.
