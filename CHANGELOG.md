# Decision log — Character Catalog (Task 2)

## [Unreleased] - 2026-12-19

### Session 1: Initialization and Router Selection

- **Created a working branch** from `routing`.
- **Selected router:** `react-router` (declarative mode).
  - **Rationale:** Simple and clear configuration via JSX (`BrowserRouter`, `Routes`, `Route`), minimal boilerplate code, and convenient testing via `MemoryRouter`.
  - **Trade-offs:** URL parameters are returned as strings and require explicit type conversion, unlike the strict typing in TanStack Router.

## [Unreleased] - 2026-12-20

### Session 2: API Layer and Data Contracts

- **Types (`src/types/character.ts`):** Added strict TypeScript interfaces (`Character`, `ApiPaginationInfo`, `CharactersResponse`) for the Rick and Morty API without `any` or unsafe type assertions.
- **API client (`src/api/rickAndMortyApi.ts`):** Added `fetchCharacters` and `fetchCharacterById` with `AbortSignal` support to prevent race conditions during rapid navigation and graceful handling of HTTP 404 responses on empty search results.

- **Shared Layout (`src/components/Layout.tsx`, `src/components/Layout.module.css`):** Implemented the root application layout with semantic navigation using `NavLink` (with active state highlighting) and a nested `<Outlet />` to render child routes.

- **Static & Fallback Pages (`src/pages/AboutPage.tsx`, `src/pages/NotFoundPage.tsx`):** Added the About page with author info and RS School course link, plus a 404 fallback page with a link returning to `/characters?page=1`.

- **Search & Pagination Controls (`src/components/SearchBar.tsx`, `src/components/Pagination.tsx`):** Added accessible search form and pagination controls synced with URL state.

- **Catalog & Master-Detail Views (`src/pages/CharactersPage.tsx`, `src/pages/CharacterDetails.tsx`):** Implemented URL-driven pagination and search with invalid page normalization (`replace: true`), race-condition protection via `AbortController`, and a side-by-side detail panel rendered through `<Outlet />` while preserving query parameters.

- **App Route Tree (`src/App.tsx`):** Configured `<BrowserRouter>` and `<Routes>` with root redirect to `/characters?page=1`, nested `<Route path=":id">` for master-detail rendering, `/about`, and `*` catch-all fallback for 404.

- **API Endpoint Fix (`src/api/rickAndMortyApi.ts`):** Updated `BASE_URL` to include the `/api` path prefix to resolve CORS errors when fetching character data.

- **Unit Tests (`src/api/rickAndMortyApi.test.ts`, `src/App.test.tsx`):** Added Vitest and React Testing Library unit tests covering API fetching, pagination, search reset, nested master-detail `Outlet`, About, and 404 routes (reaching 86.84% statement coverage).

- **E2E Tests (`e2e/pages/CatalogPage.ts`, `e2e/catalog.spec.ts`):** Added Playwright end-to-end tests using the Page Object Model (POM) and `page.route` network interception covering pagination, master-detail open/close with preserved query parameters, search with page reset, and 404 fallback against the production preview build.

### Fixed / Changed

- **E2E & Routing Base Path Alignment**: Synchronized Playwright's `baseURL` and `webServer.url` with Vite's `base: '/rs-react-setup/routing/'` and React Router's `basename` (`import.meta.env.BASE_URL`), normalized leading slashes in `CatalogPage.goto()`, and added `@types/node` for Node.js globals in `playwright.config.ts`.
  - **Justification**: Ensures E2E tests run against the production build under the exact subpath used in GitHub Pages deployment while resolving relative page navigations and TypeScript Node environment checks cleanly.

### Fixed / Changed

- **Build & GitHub Pages 404 Fallback**: Moved copying `dist/index.html` to `dist/404.html` from the `build` script into a separate `postbuild` lifecycle script in `package.json`.
  - **Justification**: Ensures CLI flags passed during deployment (such as `pnpm build --base=/rs-react-setup/routing/`) are forwarded directly to `vite build` instead of the trailing `node` command.

### Added / Changed

- **About Page Author Link**: Added a direct external link to the author's GitHub profile (`https://github.com`) in `src/pages/AboutPage.tsx`.
  - **Justification**: Provides reviewers with clear authorship attribution and a clickable reference to the developer's GitHub profile directly on the About page.

- **RS School React Course Link**: Updated the external link to the RS School React course on the About page.
  - **Justification**: Ensures users can navigate directly to the correct React course page from the About section.

## [Unreleased] - 2026-12-28

### Refactored

- **Catalog Page Decomposition (`src/hooks/useCatalogParams.ts`, `src/hooks/useCharactersList.ts`, `src/components/CharacterCard.tsx`, `src/pages/CharactersListSection.tsx`, `src/pages/CharactersPage.tsx`):** Split the monolithic `CharactersPage` component into focused, single-responsibility modules separating URL parameter synchronization, `AbortController`-managed data fetching, list state rendering, and individual character card presentation.
  - **Justification**: Improves code readability, maintainability, and adherence to linter function/file size limits while keeping each layer independently testable without altering existing routing or UI behavior.

## [Unreleased] - 2027-01-01

### Session 3: GitHub Pages SPA Fallback

- **Decision: Shared SPA Fallback**: Chose a single shared mechanism for handling nested URLs across all modules instead of separate fallback files in each module's build.
  - **Justification**: A shared SPA fallback avoids duplicating the same configuration across multiple modules and makes deployment easier to maintain. It provides a consistent way to handle direct visits to nested URLs and page reloads. The deployment workflow must preserve the shared fallback when publishing individual modules so that one module's deployment does not overwrite or break another module's routing.
- **Decision: Dynamic Module Loading in Shared Fallback**: Chose to dynamically load the appropriate module's JavaScript and CSS directly from a single shared `404.html`.
  - **Justification**: This keeps SPA fallback handling centralized in the deployment workflow and avoids requiring each module to implement its own redirect-and-restore mechanism. The fallback selects the module based on the requested URL and loads its published assets while preserving the original route.
