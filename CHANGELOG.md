# Decision Log — Mini-shop (Task 3)

## Session 1: Project Initialization and Environment Setup

- **Project:** Mini-shop (React + TypeScript).
- **Branch:** `state-management_olgavd`, created from `state-management`.
- **Environment checked:**
  - Node.js v24.24.0
  - pnpm 12.4.1
- **Tooling reviewed:**
  - Vite
  - TypeScript
  - Oxlint and Oxfmt
  - Vitest and React Testing Library
  - Playwright
  - Husky
- **Status:** Project environment inspected. No unnecessary dependencies or configuration changes made.

## Session 2: State Management Library Selection

- **Options considered:** Redux Toolkit, Zustand.
- **Selected:** Zustand.
- **Decision and justification:**
  - Simpler setup and less boilerplate code.
  - Faster to learn and implement cart functionality.
- **Concepts explained:**
  - Store, actions, selectors.
  - Selective subscriptions.
  - Redux Toolkit architecture and comparison with Zustand.

## Session 3: Store Architecture

- **Options considered:**
  - One shared store for products and cart.
  - Two separate stores: `productsStore` and `cartStore`.
- **Selected:** Two separate stores.
- **Decision and justification:**
  - Products and cart have independent state and actions.
  - Separate stores make testing easier.
  - Separation of responsibilities makes the application structure clearer.

### Cart Data Structure

- **Options considered:**
  - Store complete product objects with quantity.
  - Store only `productId` and `quantity`.
- **Selected:** Store `productId` and `quantity`.
- **Decision and justification:**
  - The cart should display current product prices.
  - Product information is retrieved from `productsStore`.
  - This avoids duplicating product data.
- **Concepts explained:**
  - Store responsibilities.
  - Separation of concerns.
  - Independent state management and testing.
  - Data duplication.
  - Normalized state.
  - Separation of product data and cart data.

### Cart Total Calculation

- **Options considered:**
  - Calculate `total` using a selector.
  - Store `total` directly in `cartStore`.
- **Selected:** Calculate `total` using a selector.
- **Decision and justification:**
  - The cart should always display current product prices.
  - The total is derived from product prices and quantities.
  - No need to store and synchronize redundant state.
- **Concepts explained:**
  - Derived state.
  - Selectors.
  - State synchronization and data consistency.

## Session 4: Context API and Theme Management

- **Selected:** React Context API for theme management.
- **Decision and justification:**
  - Context allows passing data through the component tree without prop drilling.
  - Provider makes the theme available to descendant components.
  - Context is suitable for theme management because theme changes are relatively infrequent.
  - Zustand is used for products and cart because it supports selective subscriptions.
- **Concepts explained:**
  - `createContext`.
  - Provider and `useContext`.
  - Prop drilling.
  - Context propagation and re-renders.
  - Selective subscriptions in Zustand.

## Session 5: Product Data Source

- **Options considered:**
  - FakeStore API.
  - Local `products.json`.
- **Selected:** FakeStore API.
- **Decision and justification:**
  - Provides practical experience with HTTP requests and asynchronous JavaScript.
  - Helps learn loading and error states.
  - Prepares for working with server data and TanStack Query in Task 4.
- **Concepts explained:**
  - HTTP requests.
  - Promises and async/await.
  - Loading and error states.

### Product Loading State

- **Options considered:**
  - Separate `isLoading` and `error` properties.
  - A single `status` property.
- **Selected:** A single `status` property.
- **Decision and justification:**
  - Represents the current loading phase explicitly.
  - Prevents contradictory loading states.
  - Makes loading state management easier to understand.
- **Status values:** `idle`, `loading`, `success`, `error`.

### Product Loading Architecture

- **Selected:** Fetch requests inside `productsStore`.
- **Decision and justification:**
  - `loadProducts` is responsible for fetching products.
  - The store manages products, loading status, and errors.
  - React components only trigger loading and subscribe to store state.
  - Keeps API and state management logic outside UI components.

### API Layer

- **Options considered:**
  - Perform fetch directly inside `loadProducts`.
  - Create a separate API module.
- **Selected:** Separate API module (`productsApi.ts`).
- **Decision and justification:**
  - Separates HTTP logic from state management.
  - Makes API functions easier to test and reuse.
  - Keeps Zustand store focused on application state.

### HTTP Error Handling

- **Selected:** Check `response.ok` inside `productsApi.ts`.
- **Decision and justification:**
  - `fetch` does not reject its Promise for HTTP error statuses such as 404 or 500.
  - Checking `response.ok` allows HTTP errors to be handled explicitly.
  - The API layer is responsible for detecting HTTP errors.

### Error State

- **Selected:** `error: string | null`.
- **Decision and justification:**
  - The store keeps a readable error message.
  - `null` represents the absence of an error.
  - This provides a simple error representation for the UI.

### Request Cancellation

- **Selected:** Use `AbortController`.
- **Decision and justification:**
  - A request should not continue unnecessarily after the user leaves the page.
  - Cancellation prevents an outdated request from updating application state.
- **Implementation approach:**
  - The component creates an `AbortController`.
  - The component passes `controller.signal` to `loadProducts(signal)`.
  - The component aborts the request in the `useEffect` cleanup function.
  - `getProducts(signal)` passes the signal to `fetch`.

### Abort Error Handling

- **Selected:** Treat request cancellation separately from ordinary errors.
- **Decision and justification:**
  - An aborted request is not a server or application failure.
  - `AbortError` should not change the status to `error`.
  - After cancellation, the loading status is reset to `idle` so a later visit can trigger a new request.

### Loading State Reset

- **Selected:** Reset loading state when a new request starts.
- **Decision and justification:**
  - Set `status` to `loading`.
  - Clear the previous error.
  - Keep existing products until new data is received.
  - Ensures the UI reflects the current request state.

### Product Preservation on Request Failure

- **Options considered:**
  - Clear products when a request fails.
  - Preserve previously loaded products.
- **Selected:** Preserve previously loaded products.
- **Decision and justification:**
  - Prevents users from losing already loaded data.
  - Keeps the catalog available during temporary API failures.

### Product Loading Retry

- **Options considered:**
  - Manual retry using a button.
  - Automatic retry after a specified interval.
- **Selected:** Manual retry using a button.
- **Decision and justification:**
  - Gives users control over retrying failed requests.
  - Keeps error handling simple.
  - Avoids unnecessary automatic network requests.

### Duplicate Request Prevention

- **Options considered:**
  - Allow concurrent requests.
  - Prevent new requests while one is already running.
- **Selected:** Prevent concurrent requests.
- **Decision and justification:**
  - Avoids unnecessary duplicate API requests.
  - Prevents competing requests from updating the same state.
  - Keeps loading behavior predictable.
- **Implementation approach:** Check `get().status === 'loading'` inside `loadProducts()`.

## Session 6: Cart Behavior and Persistence

### Cart Quantity Behavior

- **Selected:** Remove a cart item when its quantity reaches zero.
- **Decision and justification:**
  - A cart item should not remain with a zero quantity.
  - `removeItem(productId)` remains a separate action for explicit removal.

### Cart Item Count

- **Selected:** Calculate the cart badge using the sum of all item quantities.
- **Decision and justification:**
  - The badge represents the total number of product units.
  - It does not represent the number of unique products.

### Cart Selectors

- **Selected:** Keep cart calculations in a separate `cartSelectors.ts` module.
- **Decision and justification:**
  - Separates derived calculations from store actions.
  - Allows selectors to use cart items and current product prices from `productsStore`.
  - Keeps calculations reusable and easier to test.

### Cart Persistence

- **Options considered:**
  - Zustand `persist` middleware.
  - Custom hook synchronizing cart state with `localStorage`.
- **Selected:** Zustand `persist` middleware.
- **Decision and justification:**
  - Uses built-in Zustand functionality for persistence.
  - Avoids implementing synchronization manually.
- **Persistence scope:** Save only `items`, not actions or temporary state.

### Persistence Versioning

- **Selected:** Do not add versioning or migration logic initially.
- **Decision and justification:**
  - The current application does not require migration logic.
  - Versioning and migrations can be introduced if the persisted state structure changes in the future.

### Missing Products in Cart

- **Selected:** Keep cart items when their products are missing from the catalog.
- **Decision and justification:**
  - A missing catalog product should not be removed automatically from the user's cart.
  - The UI should indicate that the product is unavailable.
  - The user should still be able to remove the item manually.
- **UI behavior:** Display `Товар недоступен` and provide a remove action.
- **Data structure:** Keep `productId` and `quantity` in the cart item.

## Session 7: Routing and Theme Configuration

### Router Selection

- **Options considered:**
  - React Router.
  - TanStack Router.
  - No routing library.
- **Selected:** React Router.

### Theme Provider Placement

- **Selected:** Place `ThemeProvider` around the entire application, including the Router.
- **Decision and justification:**
  - Makes theme context available throughout the application.
  - Allows routed components to access the theme.

### Theme Persistence

- **Selected:** Store the theme in `localStorage` through `ThemeContext`.
- **Decision and justification:**
  - Keeps theme state management separate from Zustand stores.
  - Preserves the user's theme preference after reload.

### Applying the Theme

- **Selected:** Set `data-theme` on `document.documentElement` using `useEffect`.
- **Decision and justification:**
  - Applies the selected theme at the document root.
  - Keeps direct DOM manipulation inside an effect.

## Session 8: Unit and Component Testing Strategy

### Theme Testing

- **Selected:** Test `ThemeContext` and `ThemeProvider` using Vitest and React Testing Library.

### Store Testing

- **Selected:** Test Zustand stores directly without rendering React components.
- **Decision and justification:**
  - Store actions and state transitions can be tested independently.
  - Avoids unnecessary UI dependencies in store tests.

### API Testing

- **Options considered:**
  - Mock the API module with `vi.mock()`.
  - Replace global `fetch` using `vi.stubGlobal()`.
- **Selected:** `vi.stubGlobal()` for mocking `fetch`.
- **Decision and justification:**
  - Tests the API layer while controlling HTTP responses.
  - Allows testing success and error responses without real network requests.

### Component Testing

- **Selected:** React Testing Library.
- **Decision and justification:**
  - Tests components through user-visible behavior.
  - Avoids depending on internal component state or implementation details.

## Session 9: E2E Testing Strategy

### E2E Test Organization

- **Options considered:**
  - One combined E2E test.
  - Several independent Playwright scenarios.
- **Selected:** Several independent Playwright scenarios.
- **Planned scenarios:**
  - Product catalog.
  - Cart operations.
  - Cart persistence.
  - Navigation.
  - Theme switching.

### E2E API Strategy

- **Options considered:**
  - Use the real FakeStore API.
  - Stub API requests using `page.route()`.
- **Selected:** Stub API requests using `page.route()`.
- **Decision and justification:**
  - Makes E2E tests independent of external API availability.
  - Allows predictable test data and responses.
  - Makes test results more consistent.

### E2E localStorage Strategy

- **Selected:** Clear `localStorage` before each test.
- **Decision and justification:**
  - Keeps independent tests isolated.
  - Persistence is tested within a single test by reloading the page.
  - Allows verification that cart data survives a page reload.

## [Unreleased] - 2026-12-26

### Session 10: Product Type Definitions

- **Created** `src/types/product.ts`.
  - Added `Product` interface describing the product structure returned by FakeStore API.
  - Added `ProductRating` interface describing the nested rating object.
  - Used explicit TypeScript types instead of `any`.

**Concepts explained:**

- TypeScript interfaces.
- Nested interfaces.
- Compile-time type checking versus runtime data validation.

**Next steps:**

- Write tests for product type guards using TDD (Red → Green → Refactor).

### Session 11 — Product Type Guard Tests (2026-12-27)

**Tests added:**

- Added tests for `isProductRating`:
  - Valid rating objects.
  - Invalid input types and missing properties.
  - Non-finite numeric values (`NaN`, `Infinity`, `-Infinity`).
  - Acceptance of additional properties.
- Added tests for `isProduct`:
  - Valid product objects.
  - Invalid input types and missing required properties.
  - Incorrect property types.
  - Invalid numeric values (`NaN`, `Infinity`).
  - Invalid nested `rating` objects.
  - Acceptance of additional properties.

**TDD — RED phase:**

- Added tests before implementing the type guards.
- Verified that positive tests fail while negative tests pass with the current stub implementations.
- Test result: 39 passed, 4 failed.

**Next steps:**

- Implement `isProductRating` and make its tests pass (GREEN).
- Implement `isProduct` and make its tests pass (GREEN).
- Refactor while keeping all tests passing.

### Session 12 — Products API and Runtime Validation (2026-12-27)

**Selected:** Runtime validation of API responses using `isProduct`.

**Options considered:**

- Trust the response structure returned by FakeStore API.
- Validate the response structure at runtime.

**Decision and justification:**

- Runtime validation provides control over data received from the external API.
- Ensures that the response is an array of valid products before it enters application state.
- Reuses the existing `isProduct` type guard.
- Prevents malformed external data from being treated as valid application data.

**Implementation:**

- Created `src/api/productsApi.ts`.
- Implemented the asynchronous `getProducts()` function.
- Used `fetch()` to request products from FakeStore API.
- Added HTTP response validation using `response.ok`.
- Added runtime validation to ensure the response is an array.
- Validated every product using the existing `isProduct` type guard.
- Added explicit error messages for invalid API responses.
- Defined the return type as `Promise<Product[]>`.

**Concepts explained:**

- Runtime validation.
- External data validation.
- Type guards at API boundaries.
- Compile-time types versus runtime validation.
- HTTP response handling.
- Testing asynchronous API functions.

**TDD — RED → GREEN:**

- Added tests for `getProducts()` before implementing the API function.
- Covered successful responses.
- Covered HTTP errors (404 and 500).
- Covered network errors.
- Covered invalid JSON responses.
- Covered non-array responses.
- Covered arrays containing invalid product objects.
- Implemented `getProducts()` to satisfy the tests.

**Validation:**

- `pnpm build` — passed.
- `pnpm lint` — passed (0 warnings, 0 errors).
- `pnpm exec oxfmt --check .` — passed.
- `pnpm test` — passed (50 tests).

**Next steps:**

- Commit the API implementation and tests.

### Session 13 — Products Store with Zustand (2026-12-27)

**Implemented:**

- Created `src/store/productsStore.ts` using Zustand.
- Added products state: `products`, `status`, and `error`.
- Implemented `saveProducts` action.
- Implemented asynchronous `loadProducts` action using `getProducts`.
- Added loading, success, and error states.
- Added protection against duplicate requests while loading.
- Added handling for aborted requests.
- Preserved previously loaded products when a request fails.
- Created `src/store/productsStore.test.ts` with tests for initial state, saving products, loading, errors, and request cancellation.

**Validation:**

- `pnpm test` — 62 tests passed.
- `pnpm lint` — 0 warnings and 0 errors.
- `pnpm exec oxfmt --check .` — passed.

**Status:** Completed.

### Session 14 — API Request Cancellation Support (2026-12-27)

**Implemented:**

- Updated `getProducts()` to accept an optional `AbortSignal`.
- Passed `AbortSignal` to the `fetch` request when provided.
- Preserved backward compatibility with calls to `getProducts()` without arguments.
- Ensured that `AbortError` is propagated without being transformed by the API layer.
- Added tests verifying signal forwarding and cancellation error propagation.

**Validation:**

- `pnpm test` — 64 tests passed across 5 test files.

**Status:** Completed.

### Session 15 — Store Request Cancellation Support (2026-12-27)

**Implemented:**

- Updated `loadProducts()` to accept an optional `AbortSignal`.
- Passed the signal from the products store to `getProducts()`.
- Added a unit test verifying that the store forwards the signal to the API.

**Validation:**

- `pnpm test` — 65 tests passed across 5 test files.
- `pnpm lint` — passed with 0 warnings and 0 errors.
- `pnpm exec oxfmt --check .` — passed.
- `pnpm build` — passed.

**Status:** Completed.

### Session 16 — App Product Loading Lifecycle (2026-12-27)

**Implemented:**

- Connected the products store to the App component.
- Added product loading on App mount.
- Added request cancellation on App unmount using AbortController.
- Added tests for loading products on mount and aborting the request on unmount.

**Validation:**

- `pnpm test` — 67 tests passed across 5 test files.
- `pnpm lint` — passed with 0 warnings and 0 errors.
- `pnpm exec oxfmt --check .` — passed.
- `pnpm build` — passed.

**Status:** Completed.

### Session 17 — ProductCard Component (2026-12-27)

**Implemented:**

- Added `ProductCard` component to display product information.
- Added product image with accessible alt text.
- Added product title and formatted price.
- Added unit tests for product title, image, and price rendering.

**Validation:**

- `pnpm test` — 70 tests passed across 6 test files.
- `pnpm lint` — passed with 0 warnings and 0 errors.
- `pnpm build` — passed.

**Additional:**

- Resolved VS Code TypeScript language service compatibility with TypeScript 7.0.2.

**Status:** Completed.

### Session 18 — ProductList Component (2026-12-27)

**Implemented:**

- Added `ProductList` component to display products from the Zustand store.
- Connected the component to the products store using a selector.
- Rendered each product using the reusable `ProductCard` component.
- Added an empty-state message when no products are available.
- Added unit tests covering product rendering and the empty state.

**Testing:**

- Followed the TDD approach: RED → GREEN.
- `pnpm test` — 72 tests passed across 7 test files.
- `pnpm lint` — passed with 0 warnings and 0 errors.
- `pnpm exec oxfmt --check .` — passed.
- `pnpm build` — passed.

**Status:** Completed.

### Session 19 — App Integration and ProductList States (2026-12-27)

**Implemented:**

- Connected `ProductList` to the main `App` component.
- Added product loading on component mount.
- Added request cancellation using `AbortController` when the component unmounts.
- Added a loading message while products are being fetched.
- Added error message rendering when product loading fails.
- Extended `App` and `ProductList` unit tests to cover the new behavior.

**Testing:**

- Added tests for product list rendering in `App`.
- Added tests for loading and error states in `ProductList`.
- Test suite verification is pending.

**Status:** In progress.

### Session 19 — App Integration and ProductList States (2026-12-27)

**Implemented:**

- Connected `ProductList` to the main `App` component.
- Added product loading on component mount.
- Added request cancellation using `AbortController` when the component unmounts.
- Added a loading message while products are being fetched.
- Added error message rendering when product loading fails.
- Extended `App` and `ProductList` unit tests to cover the new behavior.

**Testing:**

- Followed the TDD approach: RED → GREEN.
- `pnpm test` — 75 tests passed across 7 test files.
- `pnpm lint` — passed with 0 warnings and 0 errors.
- `pnpm exec oxfmt --check .` — passed.
- `pnpm build` — passed.

**Status:** Completed.

### Session 20 — Cart Store (2026-12-27)

**Implemented:**

- Added a Zustand store for shopping cart state in `src/store/cartStore.ts`.
- Defined cart items using `productId` and `quantity`.
- Added `addItem` action to add products to the cart.
- Implemented quantity increment when adding an existing product.
- Added `removeItem` action to remove products from the cart.
- Added `updateQuantity` action to update product quantities.
- Added `clearCart` action to empty the cart.
- Used immutable state updates with `map`, `filter`, and spread syntax.

**Testing:**

- Followed the TDD approach: RED → GREEN → REFACTOR.
- Added 7 unit tests in `src/store/cartStore.test.ts`.
- `pnpm test` — 82 tests passed across 8 test files.
- `pnpm lint` — passed with 0 warnings and 0 errors.
- `pnpm exec oxfmt --check .` — passed.
- `pnpm build` — passed.

**Status:** Completed.

**Status:** Implementation completed; code quality checks require final cleanup.

### Session 21 — Cart Selectors (2026-12-27)

**Implemented:**

- Added `src/store/cartSelectors.ts` with derived cart selectors.
- Added `selectCartItemCount` to calculate the total quantity of products in the cart.
- Added `selectCartUniqueItemCount` to count distinct cart items.
- Added `selectCartTotal` to calculate the total cart price using product prices and quantities.
- Used derived values instead of duplicating calculated data in the Zustand store.
- Added unit tests in `src/store/cartSelectors.test.ts`.

**Testing:**

- Followed the TDD approach: RED → GREEN.
- `pnpm test` — 86 tests passed across 9 test files.
- `pnpm lint` — passed.
- `pnpm build` — passed.
- `pnpm exec oxfmt --check .` — passed.

**Status:** Completed.

### Session 22 — Cart UI and Component Tests (2026-12-27)

#### Added

- Implemented `Cart` component to display cart contents and the total price.
- Added `CartItem` component to display individual products in the cart.
- Added quantity controls for increasing and decreasing product quantities.
- Added the ability to remove products from the cart.
- Added an empty cart state.

#### Tests

- Added tests for empty cart rendering.
- Added tests for displaying cart products and calculating the total price.
- Added tests for cart control buttons.
- Refactored cart tests into smaller test groups.
- Added a shared store reset helper for test isolation.

#### Quality

- Applied Oxfmt formatting.
- Resolved Oxlint warnings.
- Verified all 91 tests pass.
- Verified lint reports 0 warnings and 0 errors.

### Session 23 — Cart Interaction Tests (2026-12-27)

#### Tests

- Added user interaction tests with `userEvent`.
- Tested increasing and decreasing product quantities.
- Tested disabled decrease button when quantity is one.
- Tested removing products from the cart.
- Tested automatic total price recalculation after quantity changes.
- Refactored Cart tests into smaller groups.

#### Quality

- All 95 tests pass.
- Oxlint reports 0 warnings and 0 errors.

### Session 24 — ProductCard Cart Integration (2026-12-27)

#### Implemented

- Connected `ProductCard` to the Zustand cart store.
- Added an **Add to cart** button to each product card.
- Used the `useCartStore` selector to access the `addItem` action.
- Implemented product addition by passing `product.id` to `addItem`.
- Reused the existing cart store logic to increment the quantity of products already in the cart.

#### Tests

- Followed the TDD approach: RED → GREEN.
- Added a test verifying that the Add to cart button is rendered.
- Added a test verifying that clicking the button adds the product to the cart.
- Verified that the cart contains the expected `productId` and `quantity`.

#### Quality

- `pnpm test` — 101 tests passed across 10 test files.
- `pnpm lint` — passed with 0 warnings and 0 errors.
- `pnpm build` — passed.
- `pnpm exec oxfmt --check .` — passed.

**Status:** Completed.

### Session 25 — Store Reliability Improvements (2026-12-27)

#### Cart Persistence

- Added Zustand `persist` middleware to the cart store.
- Persisted cart items in `localStorage` using the `cart-storage` key.
- Added tests for saving and rehydrating cart data.

#### Products Store

- Added request IDs to prevent outdated requests from overwriting newer state.
- Added active AbortSignal tracking.
- Allowed a new request to start after the previous request has been aborted.
- Updated `saveProducts` to invalidate pending requests.
- Added tests for request cancellation and stale request protection.

#### Tests

- Followed the TDD approach for stale request protection: RED → GREEN.
- All 101 tests pass across 10 test files.

#### Quality

- `pnpm lint` — passed with 0 warnings and 0 errors.
- `pnpm build` — passed.
- `pnpm exec oxfmt --check .` — passed.

**Status:** Completed.
