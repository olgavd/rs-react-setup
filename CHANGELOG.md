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

### Session 26 — Product Catalog Layout

- **Options considered:**
  - Grid layout.
  - Vertical list layout.
- **Selected:** Vertical list layout.
- **Decision and justification:**
  - The vertical list looks more visually appealing.
- **Status:** Decision recorded; implementation pending.

### Session 27 — Product Card Design

- **Options considered:**
  - Compact horizontal card.
  - Spacious horizontal card.
- **Selected:** Spacious horizontal card.
- **Decision and justification:**
- The overall appearance is cleaner and more balanced.
- More whitespace creates a less cluttered interface.
- **Status:** Decision recorded; implementation pending.

### Session 28 — Color Palette

- **Options considered:**
  - Warm neutral palette: cream background, white cards, dark text, sand accents.
  - Cool minimalist palette: light gray background, white cards, navy text, blue accents.
- **Selected:** Warm neutral palette.
- **Decision and justification:**
  - Creates a cozy and calm atmosphere.
  - Soft colors make the interface visually comfortable.
  - The overall appearance feels balanced and welcoming.
- **Status:** Decision recorded; implementation pending.

### Session 29 — Styling Architecture

- **Options considered:**
  - CSS Modules: component-scoped styles in separate files.
  - Single global CSS file: all styles in one place.
- **Selected:** CSS Modules.
- **Decision and justification:**
  - Keeps styles isolated between components.
  - Makes the project easier to maintain.
  - Keeps component styles organized close to their components.
- **Status:** Decision recorded; implementation pending.

### Session 30 — Page Layout Width

- **Options considered:**
  - Centered layout with limited content width.
  - Wide layout using most of the viewport.
- **Selected:** Wide layout.
- **Decision and justification:**
  - Uses the available screen width more effectively.
  - Reduces empty space on the sides.
- **Status:** Decision recorded; implementation pending.

### Session 31 — Page Structure

- **Options considered:**
  - Top navigation bar with store title, theme switch, and cart.
  - Sidebar layout with controls and cart on the left.
- **Selected:** Top navigation bar.
- **Decision and justification:**
  - Feels more familiar to users.
  - Keeps the page structure simple.
  - Makes navigation more convenient.
- **Status:** Decision recorded; implementation pending.

### Session 32 — Product List Presentation

- **Options considered:**
  - Vertical list with horizontal product rows.
  - Grid of product cards in multiple columns.
- **Selected:** Grid of product cards.
- **Decision and justification:**
  - Allows users to see more products at the same time.
- **Status:** Decision recorded; implementation pending.

### Session 33 — Product Grid Columns

- **Options considered:**
  - 2 columns with larger product cards.
  - 4 columns with more compact product cards.
- **Selected:** 4 columns.
- **Decision and justification:**
  - Makes better use of the wide catalog area.
  - Allows users to see more products at once.
- **Status:** Decision recorded; implementation pending.

### Session 34 — Responsive Product Grid

- **Options considered:**
  - Desktop: 4 columns; tablet: 2; mobile: 1.
  - Desktop: 4 columns; tablet: 3; mobile: 2.
- **Selected:** 4 / 2 / 1 columns for desktop, tablet, and mobile.
- **Decision and justification:**
  - Keeps product cards large enough to view comfortably on smaller screens.
- **Status:** Decision recorded; implementation pending.

### Session 35 — Product Image Presentation

- **Options considered:**
  - Large product image occupying a prominent part of the card.
  - Compact product image with more space for text.
- **Selected:** Large product image.
- **Decision and justification:**
  - Makes products more noticeable.
  - Makes product cards more attractive.
  - Helps users choose products by their images.
- **Status:** Decision recorded; implementation pending.

### Session 36 — Product Image Fit

- **Options considered:**
  - `object-fit: contain`: show the entire product image.
  - `object-fit: cover`: fill the image area, potentially cropping the product.
- **Selected:** `object-fit: contain`.
- **Decision and justification:**
  - Ensures the entire product is visible without cropping.
  - Helps users examine product details.
- **Status:** Decision recorded; implementation pending.

### Session 37 — Product Card Information

- **Options considered:**
  - Basic: title, price, and Add to cart button.
  - Extended: title, price, rating, description, and Add to cart button.
- **Selected:** Extended product information.
- **Decision and justification:**
  - Provides more useful information directly on product cards.
  - Helps users compare products and make decisions.
- **Status:** Decision recorded; implementation pending.

### Session 38 — Product Rating Display

- **Options considered:**
  - Stars and numeric rating (e.g. 4.5 / 5).
  - Numeric rating only (e.g. 4.5).
- **Selected:** Stars and numeric rating.
- **Decision and justification:**
  - Makes product ratings easier to recognize visually.
  - Provides the exact rating value alongside the stars.
- **Status:** Decision recorded; implementation pending.

### Session 39 — Product Description Length

- **Options considered:**
  - Short description: one or two sentences.
  - Detailed description: several sentences.
- **Selected:** Short product description.
- **Decision and justification:**
  - Keeps product cards clean and readable.
  - Helps users browse and compare products quickly.
- **Status:** Decision recorded; implementation pending.

### Session 40 — Add to Cart Button Style

- **Options considered:**
  - Filled button with contrasting background.
  - Outlined button with transparent background.
- **Selected:** Outlined button.
- **Decision and justification:**
  - Creates a subtle and clean appearance.
  - Can be adapted to both light and dark themes.
- **Status:** Decision recorded; implementation pending.

### Session 41 — Product Card Background

- **Options considered:**
  - Contrasting card background.
  - Soft card background close to the page background.
- **Selected:** Soft card background.
- **Decision and justification:**
  - Creates a calm and minimalistic appearance.
  - Keeps the interface visually consistent.
  - Can be adapted to both light and dark themes.
- **Status:** Decision recorded; implementation pending.

### Session 42 — Product Card Borders

- **Options considered:**
  - No borders, using a subtle shadow.
  - Thin borders around product cards.
- **Selected:** No borders, subtle shadow.
- **Decision and justification:**
  - Creates a lighter and cleaner appearance.
  - Maintains the minimalistic design.
  - Works well with both light and dark themes.
- **Status:** Decision recorded; implementation pending.

### Session 43 — Product Card Hover Effect

- **Options considered:**
  - No hover effect.
  - Subtle lift with an enhanced shadow.
- **Selected:** Subtle lift and enhanced shadow.
- **Decision and justification:**
  - Makes the interface feel more interactive.
  - Provides visual feedback when hovering over products.
  - Keeps the animation subtle and unobtrusive.
- **Status:** Decision recorded; implementation pending.

### Session 44 — Product Card Corner Radius

- **Options considered:**
  - Slightly rounded corners.
  - Strongly rounded corners.
- **Selected:** Slightly rounded corners.
- **Decision and justification:**
  - Creates a clean and restrained appearance.
  - Keeps the product cards looking modern and minimalistic.
- **Status:** Decision recorded; implementation pending.

### Session 45 — Product Card Spacing

- **Options considered:**
  - Compact spacing between product cards.
  - Spacious spacing between product cards.
- **Selected:** Compact spacing.
- **Decision and justification:**
  - Allows more products to fit on the screen.
  - Makes better use of the available catalog space.
- **Status:** Decision recorded; implementation pending.

### Session 46 — Cart Access

- **Options considered:**
  - Cart page accessed from the top navigation bar.
  - Slide-out cart drawer.
- **Selected:** Separate cart page.
- **Decision and justification:**
  - Keeps navigation simple and familiar.
  - Fits the existing React Router architecture.
  - Provides enough space for cart items and totals.
- **Status:** Decision recorded; implementation pending.

### Session 47 — Cart Page Layout

- **Options considered:**
  - Vertical product list with total below.
  - Product list with a side order summary.
- **Selected:** Product list with a side order summary.
- **Decision and justification:**
  - Keeps the order total visible while browsing cart items.
  - Creates a familiar e-commerce shopping experience.
  - Can adapt to a vertical layout on smaller screens.
- **Status:** Decision recorded; implementation pending.

### Session 48 — Cart Item Presentation

- **Options considered:**
  - Compact cart item with basic information.
  - Spacious cart item with detailed information and controls.
- **Selected:** Spacious cart item presentation.
- **Decision and justification:**
  - Makes product information easier to read.
  - Provides convenient quantity controls.
  - Shows the total price for each cart item.
- **Status:** Decision recorded; implementation pending.

### Session 49 — Cart Quantity Controls

- **Options considered:**
  - Compact minus and plus buttons.
  - Larger quantity control with a shared border.
- **Selected:** Larger quantity control with a shared border.
- **Decision and justification:**
  - Makes quantity controls easier to use.
  - Improves usability on mobile devices.
  - Creates a clear and consistent interface.
- **Status:** Decision recorded; implementation pending.

### Session 50 — Empty Cart State

- **Options considered:**
  - Minimal empty cart with an icon and short message.
  - Empty cart with an icon, message, and Continue shopping button.
- **Selected:** Empty cart with a Continue shopping button.
- **Decision and justification:**
  - Clearly informs users that the cart is empty.
  - Provides an easy way to return to the product catalog.
  - Improves the overall shopping experience.
- **Status:** Decision recorded; implementation pending.

### Session 51 — Checkout Button Style

- **Options considered:**
  - Outlined button, consistent with Add to cart.
  - Filled button, visually emphasizing the main cart action.
- **Selected:** Filled Checkout button.
- **Decision and justification:**
  - Makes the main cart action more noticeable and easier to find.
  - Creates a clear visual hierarchy.
  - The button color will adapt to the active theme.
- **Status:** Decision recorded; implementation pending.

### Session 52 — Checkout Behavior

- **Options considered:**
  - Demo checkout with a success message and cart reset.
  - Full checkout form with customer and delivery details.
- **Selected:** Demo checkout with a success message and cart reset.
- **Decision and justification:**
  - Covers the basic checkout interaction without unnecessary complexity.
  - Keeps the implementation focused on the assignment requirements.
  - Does not require a backend order submission.
- **Status:** Decision recorded; implementation pending.

### Session 53 — Theme Switch Placement

- **Options considered:**
  - Theme switch in the top navigation bar next to the cart.
  - Theme switch in a separate settings section.
- **Selected:** Theme switch in the top navigation bar.
- **Decision and justification:**
  - Makes theme switching easy to find and access.
  - Keeps the main controls together.
  - Matches the required top-level theme control.
- **Status:** Decision recorded; implementation pending.

### Session 54 — Theme Switch Appearance

- **Options considered:**
  - Compact button with a sun/moon icon.
  - Toggle with Light / Dark text labels.
- **Selected:** Compact sun/moon icon button.
- **Decision and justification:**
  - Saves space in the top navigation bar.
  - Keeps the interface clean and minimalistic.
  - Clearly communicates the theme switching action.
- **Status:** Decision recorded; implementation pending.

### Session 55 — Theme Persistence

- **Options considered:**
  - Save the selected theme in localStorage.
  - Always start with the light theme after reload.
- **Selected:** Persist the selected theme in localStorage.
- **Decision and justification:**
  - Preserves the user's theme preference after reload.
  - Provides a consistent experience.
  - Uses browser storage without requiring a backend.
- **Status:** Decision recorded; implementation pending.

### Session 56 — Initial Theme

- **Options considered:**
  - Always start with the light theme.
  - Always start with the dark theme.
  - Detect the system color scheme.
- **Selected:** Detect the system color scheme.
- **Decision and justification:**
  - Respects the user's device preferences on first visit.
  - Provides a comfortable initial experience.
  - A manually selected theme saved in localStorage takes priority.
- **Status:** Decision recorded; implementation pending.

### Session 57 — Theme Transition

- **Options considered:**
  - Instant theme switching without animation.
  - Smooth color transitions between themes.
- **Selected:** Smooth theme transitions.
- **Decision and justification:**
  - Makes theme switching visually pleasant.
  - Creates a more polished user experience.
  - Can be implemented with CSS transitions without additional libraries.
- **Status:** Decision recorded; implementation pending.

### Session 58 — Dark Theme Palette

- **Options considered:**
  - Warm dark palette with graphite background, dark gray cards, light text, and sand accents.
  - Strict black-and-white palette.
- **Selected:** Warm dark palette.
- **Decision and justification:**
  - Preserves the warm and neutral visual identity.
  - Creates a consistent appearance across both themes.
  - Provides a comfortable dark interface.
- **Status:** Decision recorded; implementation pending.

### Session 59 — Theme Contrast

- **Options considered:**
  - High contrast with bright white text on a dark background.
  - Moderate contrast with soft light-gray text on a graphite background.
- **Selected:** Moderate contrast.
- **Decision and justification:**
  - Complements the warm dark palette.
  - Creates a softer visual appearance.
  - Maintains sufficient text readability.
- **Status:** Decision recorded; implementation pending.

### Session 60 — Theme Toggle Accessibility

- **Options considered:**
  - Dynamic aria-label describing the target theme.
  - Icon-only button without an accessible label.
- **Selected:** Dynamic aria-label.
- **Decision and justification:**
  - Makes the theme toggle accessible to screen reader users.
  - Clearly communicates the button action.
  - Improves accessibility without changing the visual design.
- **Status:** Decision recorded; implementation pending.

### Session 61 — Navigation Structure

- **Options considered:**
  - Separate Catalog and Cart links in the top navigation.
  - Catalog link and a dedicated cart icon with an item count.
- **Selected:** Catalog link and cart icon with an item count.
- **Decision and justification:**
  - Keeps the navigation compact.
  - Makes cart access convenient.
  - Follows familiar e-commerce interface patterns.
- **Status:** Decision recorded; implementation pending.

### Session 62 — Cart Item Count

- **Options considered:**
  - Display the total quantity of all product units.
  - Display the number of unique product positions.
- **Selected:** Total quantity of all product units.
- **Decision and justification:**
  - Shows the actual number of items in the cart.
  - Updates when product quantities change.
  - Reuses the existing selectCartItemCount selector.
- **Status:** Decision recorded; implementation pending.

### Session 63 — Empty Cart Badge

- **Options considered:**
  - Hide the cart count badge when the cart is empty.
  - Display a zero count badge.
- **Selected:** Hide the badge when the cart is empty.
- **Decision and justification:**
  - Keeps the navigation interface clean.
  - Avoids displaying unnecessary information.
  - Shows the badge only when there are items in the cart.
- **Status:** Decision recorded; implementation pending.

### Session 64 — Cart Icon Style

- **Options considered:**
  - Outline cart icon.
  - Filled cart icon.
- **Selected:** Outline cart icon.
- **Decision and justification:**
  - Matches the minimalistic interface design.
  - Keeps the navigation visually lightweight.
  - Fits well with the theme toggle icon.
- **Status:** Decision recorded; implementation pending.

### Session 65 — Cart Icon Badge Position

- **Options considered:**
  - Badge in the top-right corner of the cart icon.
  - Badge beside the cart icon.
- **Selected:** Badge in the top-right corner of the cart icon.
- **Decision and justification:**
  - Keeps the navigation compact.
  - Uses a familiar e-commerce interface pattern.
  - Makes the cart count easy to notice.
- **Status:** Decision recorded; implementation pending.

### Session 66 — Cart Badge Shape

- **Options considered:**
  - Circular badge.
  - Oval badge.
- **Selected:** Circular badge.
- **Decision and justification:**
  - Keeps the cart indicator compact.
  - Matches the minimalistic outline cart icon.
  - Maintains a clean navigation design.
- **Status:** Decision recorded; implementation pending.

### Session 67 — Cart Badge Color

- **Options considered:**
  - Warm sand accent color.
  - Neutral dark color.
- **Selected:** Warm sand accent color (#B77955).
- **Decision and justification:**
  - Matches the warm neutral color palette.
  - Makes the cart count noticeable.
  - Keeps the navigation visually consistent.
- **Status:** Decision recorded; implementation pending.

### Session 68 — Cart Badge Text Color

- **Options considered:**
  - White text (#FFFFFF).
  - Dark text (#2D2926).
- **Selected:** White text (#FFFFFF).
- **Decision and justification:**
  - Provides clear contrast against the sand accent background.
  - Keeps the badge number easy to read.
  - Maintains a clean visual appearance.
- **Status:** Decision recorded; implementation pending.

### Session 69 — Cart Badge Font Weight

- **Options considered:**
  - Medium font weight.
  - Bold font weight.
- **Selected:** Bold font weight.
- **Decision and justification:**
  - Makes the cart count more noticeable.
  - Improves readability in the small circular badge.
  - Keeps the indicator visually clear.
- **Status:** Decision recorded; implementation pending.

### Session 70 — Cart Badge Size

- **Options considered:**
  - Small badge (20 × 20 px).
  - Medium badge (26 × 26 px).
- **Selected:** Medium badge (26 × 26 px).
- **Decision and justification:**
  - Keeps the badge compact.
  - Makes the cart count easier to read.
  - Maintains a balanced appearance next to the cart icon.
- **Status:** Decision recorded; implementation pending.

### Session 71 — Cart Badge Animation

- **Options considered:**
  - No animation.
  - Subtle scale animation when the count changes.
- **Selected:** No animation.
- **Decision and justification:**
  - Keeps the interface calm and minimalistic.
  - Avoids unnecessary visual movement.
  - Updates the cart count immediately.
- **Status:** Decision recorded; implementation pending.

### Session 72 — Navigation Bar Position

- **Options considered:**
  - Sticky navigation bar.
  - Static navigation bar.
- **Selected:** Sticky navigation bar.
- **Decision and justification:**
  - Keeps navigation accessible while scrolling.
  - Makes the cart and theme switch always available.
  - Improves convenience when browsing the catalog.
- **Status:** Decision recorded; implementation pending.

### Session 73 — Navigation Bar Height

- **Options considered:**
  - Compact navigation bar (56 px).
  - Spacious navigation bar (72 px).
- **Selected:** Spacious navigation bar (72 px).
- **Decision and justification:**
  - Provides more breathing room for navigation elements.
  - Creates a balanced appearance with spacious product cards.
  - Improves visual hierarchy.
- **Status:** Decision recorded; implementation pending.

### Session 74 — Navigation Bar Background

- **Options considered:**
  - White background.
  - Cream background (#F5F0E8).
- **Selected:** Cream background (#F5F0E8).
- **Decision and justification:**
  - Matches the warm neutral color palette.
  - Creates a consistent appearance across the page.
  - Keeps the navigation visually harmonious with the overall design.
- **Status:** Decision recorded; implementation pending.

### Session 75 — Navigation Bar Separation

- **Options considered:**
  - Thin bottom border.
  - Soft shadow.
- **Selected:** Thin bottom border.
- **Decision and justification:**
  - Subtly separates navigation from page content.
  - Maintains the minimalistic design.
  - Avoids unnecessary visual effects.
- **Status:** Decision recorded; implementation pending.

### Session 76 — Navigation Bar Content Width

- **Options considered:**
  - Full-width navigation content.
  - Navigation content aligned with the catalog container.
- **Selected:** Navigation content aligned with the catalog container.
- **Decision and justification:**
  - Keeps navigation and catalog aligned.
  - Creates a consistent page layout.
  - Improves visual balance.
- **Status:** Decision recorded; implementation pending.

### Session 77 — Navigation Bar Z-Index

- **Options considered:**
  - Moderate z-index (10).
  - High z-index (100).
- **Selected:** Moderate z-index (10).
- **Decision and justification:**
  - Keeps the sticky navigation above regular page content.
  - Avoids unnecessarily high stacking priority.
  - Reduces potential conflicts with other interface layers.
- **Status:** Decision recorded; implementation pending.

### Session 78 — Navigation Bar Mobile Behavior

- **Options considered:**
  - Keep all navigation elements in one row.
  - Move the theme switch into a separate menu.
- **Selected:** Keep all navigation elements in one row.
- **Decision and justification:**
  - Keeps navigation simple and accessible.
  - Avoids unnecessary mobile menus.
  - Fits the three navigation elements into a compact layout.
- **Status:** Decision recorded; implementation pending.

### Session 79 — Mobile Navigation Spacing

- **Options considered:**
  - Keep desktop spacing on mobile.
  - Reduce horizontal spacing on mobile.
- **Selected:** Reduce horizontal spacing on mobile.
- **Decision and justification:**
  - Makes better use of limited screen width.
  - Keeps navigation elements comfortably separated.
  - Preserves a clean mobile layout.
- **Status:** Decision recorded; implementation pending.

### Session 80 — Navigation Control Touch Targets

- **Options considered:**
  - Compact icon buttons.
  - Touch-friendly buttons with at least 44 × 44 px clickable areas.
- **Selected:** Touch-friendly buttons with at least 44 × 44 px clickable areas.
- **Decision and justification:**
  - Improves usability on mobile devices.
  - Makes navigation controls easier to tap.
  - Supports accessibility.
- **Status:** Decision recorded; implementation pending.

### Session 81 — Catalog Page Heading

- **Options considered:**
  - Simple catalog heading.
  - Decorative heading with additional elements.
- **Selected:** Simple catalog heading.
- **Decision and justification:**
  - Keeps the interface minimalistic.
  - Makes the product catalog easy to identify.
  - Avoids unnecessary decoration.
- **Status:** Decision recorded; implementation pending.

### Session 82 — Product Loading State

- **Options considered:**
  - Simple loading message.
  - Animated skeleton product cards.
- **Selected:** Simple loading message.
- **Decision and justification:**
  - Keeps the implementation straightforward.
  - Avoids unnecessary animations.
  - Provides clear feedback while products load.
- **Status:** Decision recorded; implementation pending.

### Session 83 — Product Loading Error State

- **Options considered:**
  - Error message only.
  - Error message with a retry button.
- **Selected:** Error message with a retry button.
- **Decision and justification:**
  - Clearly communicates loading failures.
  - Allows users to retry without reloading the page.
  - Improves the user experience.
- **Status:** Decision recorded; implementation pending.

### Session 84 — Product Catalog Empty State

- **Options considered:**
  - Simple empty-state message.
  - Empty-state illustration with additional text.
- **Selected:** Simple empty-state message.
- **Decision and justification:**
  - Keeps the interface lightweight.
  - Avoids unnecessary visual elements.
  - Clearly communicates that no products are available.
- **Status:** Decision recorded; implementation pending.

### Session 85 — Cart Layout on Mobile

- **Options considered:**
  - Keep the desktop two-column layout.
  - Stack cart items and order summary vertically.
- **Selected:** Stack cart items and order summary vertically.
- **Decision and justification:**
  - Uses available mobile screen width efficiently.
  - Keeps cart items readable.
  - Makes the order summary accessible below the cart items.
- **Status:** Decision recorded; implementation pending.

### Session 86 — Keyboard Focus Indicators

- **Options considered:**
  - Minimal browser-default focus indicators.
  - Clearly visible custom focus indicators.
- **Selected:** Clearly visible custom focus indicators.
- **Decision and justification:**
  - Improves keyboard navigation.
  - Makes the currently focused element easy to identify.
  - Supports accessibility without changing the overall design.
- **Status:** Decision recorded; implementation pending.

### Session 87 — Reduced Motion Support

- **Options considered:**
  - Use the same transitions for all users.
  - Respect the prefers-reduced-motion setting.
- **Selected:** Respect the prefers-reduced-motion setting.
- **Decision and justification:**
  - Respects user accessibility preferences.
  - Reduces unnecessary motion.
  - Keeps theme transitions comfortable.
- **Status:** Decision recorded; implementation pending.

### Session 88 — Final Interface Consistency

- **Options considered:**
  - Use independent styles for individual components.
  - Maintain shared design rules across the application.
- **Selected:** Maintain shared design rules across the application.
- **Decision and justification:**
  - Keeps colors, spacing, typography, and controls consistent.
  - Makes the application easier to maintain.
  - Creates a cohesive shopping experience.
- **Status:** Decision recorded; implementation pending.

### Session 89 — Theme Context API

- **Options considered:**
  - A: `theme` + `toggleTheme()`.
  - B: `theme` + `setTheme(theme)`.
- **Selected:** A — `theme` + `toggleTheme()`.
- **Decision and justification:**
  - Provides a simple API for the theme switch button.
  - Encapsulates theme switching inside the context.
- **Status:** Decision recorded; implementation pending.

### Session 90 — Initial Theme Priority Update

- **Previous decision:** A manually selected theme saved in localStorage takes priority.
- **Updated decision:** Always detect the system color scheme on startup.
- **Justification:**
  - Keeps the application synchronized with the operating system preference.
  - Avoids restoring an outdated manual theme choice.
- **Status:** Decision recorded; implementation pending.

### Session 91 — Application Routing Structure

- **Options considered:**
  - Place BrowserRouter inside App with Navbar outside Routes.
  - Place navigation separately on each page.
- **Selected:** BrowserRouter inside App, with a shared Navbar before Routes.
- **Decision and justification:**
  - Keeps navigation visible across all pages.
  - Avoids duplicating navigation components.
  - Separates catalog and cart into independent routes.
  - Keeps ThemeProvider above the router.
- **Status:** Decision recorded; implementation pending.

### Session 92 — Page Components Organization

- **Options considered:**
  - A: Store page components in a dedicated `pages/` directory.
  - B: Store page components in a `routes/` directory.
- **Selected:** A — dedicated `pages/` directory.
- **Decision and justification:**
  - Clearly separates full application pages from reusable components.
  - Keeps routing configuration in `App.tsx`.
  - Makes the project structure easier to understand and maintain.
- **Status:** Decision recorded; implementation pending.

### Session 93 — Catalog Page Data Loading

- **Options considered:**
  - A: Keep product loading in App.tsx.
  - B: Move product loading into CatalogPage.
- **Selected:** B — CatalogPage manages product loading.
- **Decision and justification:**
  - Keeps App.tsx focused on application routing.
  - Makes CatalogPage responsible for catalog data.
  - Separates page responsibilities.
- **Status:** Decision recorded; implementation pending.

### Session 94 — Page and App Test Organization

- **Options considered:**
  - A: Move catalog loading tests into CatalogPage.test.tsx.
  - B: Keep all tests in App.test.tsx.
- **Selected:** A — separate tests by component responsibility.
- **Decision and justification:**
  - Keeps catalog loading tests close to CatalogPage.
  - Makes App tests focused on routing and navigation.
  - Improves test organization and maintainability.
- **Status:** Decision recorded; implementation pending.

### Session 95 — CSS Organization

- **Options considered:**
  - A: Regular CSS with shared stylesheets and CSS variables.
  - B: CSS Modules with component-scoped styles.
- **Selected:** A — Regular CSS.
- **Decision and justification:**
  - Keeps styling simple for a small application.
  - CSS variables support consistent colors and spacing.
  - Makes light and dark themes easier to maintain.
- **Status:** Decision recorded; implementation pending.

### Session 96 — Shared Content Container

- **Options considered:**
  - A: One shared container for navigation, catalog, and cart.
  - B: Separate container widths for navigation and page content.
- **Selected:** A — One shared container.
- **Decision and justification:**
  - Aligns navigation and page content along the same edges.
  - Creates a consistent layout across the application.
  - Simplifies responsive styling.
- **Status:** Decision recorded; implementation pending.

### Session 97 — Navigation Layout

- **Options considered:**
  - A: Logo on the left, cart and theme toggle on the right.
  - B: Catalog link on the left, cart and theme toggle on the right.
- **Selected:** B — Catalog link on the left; cart and theme toggle on the right.
- **Decision and justification:**
  - Keeps navigation minimal and focused on shopping.
  - Provides direct access to the catalog and cart.
  - Avoids an unnecessary logo element.
- **Status:** Decision recorded; implementation pending.

### Session 98 — Theme Toggle Styling

- **Options considered:**
  - A: Keep Unicode sun and moon symbols.
  - B: Replace symbols with SVG icons.
- **Selected:** A — Keep Unicode symbols.
- **Decision and justification:**
  - Avoids additional implementation complexity.
  - Reuses the existing theme toggle logic.
  - Requires only a CSS class for styling.
- **Status:** Decision recorded; implementation pending.

### Session 99 — Product Card Styling

- **Options considered:**
  - A: Minimal cards with a border and no shadow.
  - B: Cards with a border and a subtle hover shadow.
- **Selected:** B — Cards with a subtle hover shadow.
- **Decision and justification:**
  - Adds visual depth to product cards.
  - Highlights cards during interaction.
  - Keeps the overall design clean and restrained.
- **Status:** Decision recorded; implementation pending.

  ### Session 100 — Product Image Background in Dark Theme

- **Selected:** Keep product image backgrounds white in both themes.
- **Decision and justification:**
  - Preserves the original appearance and colors of product images.
  - Maintains consistent image presentation across themes.
- **Status:** Decision recorded; implementation pending.

### Session 102 — Cart Item Quantity Component

- **Implemented:**
  - Extracted cart quantity controls into `src/components/CartItemQuantity.tsx`.
  - Updated `CartItem` to use the new component.
- **Decision and rationale:**
  - Keeps `CartItem` concise.
  - Separates quantity management from product presentation.
- **Status:** Completed.

### Session 103 — Deployment Strategy

- **Options considered:**
  - GitHub Pages with manual deployment.
  - GitHub Pages with automated deployment through GitHub Actions.
- **Selected:** GitHub Pages with manual deployment.
- **Decision and justification:**
  - Uses the existing GitHub repository infrastructure.
  - Keeps deployment simple without adding another GitHub Actions workflow.
  - Allows publishing the production build directly through GitHub Pages settings.
- **Deployment method:** Manual deployment.
- **Base path:** `/rs-react-setup/`.
- **Status:** Decision recorded; implementation pending.

### Session 104 — E2E Test File Organization

**Options considered:**

- A: Keep all E2E scenarios in one `example.spec.ts` file.
- B: Split E2E scenarios into separate files by application functionality.

**Selected:** B — separate E2E test files.

**Decision and justification:**

- `e2e/catalog.spec.ts` — catalog loading and adding products to the cart.
- `e2e/cart.spec.ts` — changing product quantities and cart persistence.
- `e2e/theme.spec.ts` — switching the application theme.
- Separating tests by functionality makes the test suite easier to read, maintain, debug, and extend.
- Each test file can be executed independently.

**Trade-off:**

- Shared test data and setup may initially be duplicated across files.

**Status:** Decision recorded; test migration and verification pending.

### Session 106 — Canonical Catalog URL

- **Decision:** Use the Vite base URL as the React Router `basename`.
- **Implementation:**
  - Replaced the hardcoded `basename="/rs-react-setup"` in `src/App.tsx` with `basename={import.meta.env.BASE_URL}`.
  - Updated the Catalog link to use `to="./"`.
- **Rationale:**
  - Keeps the router base path synchronized with Vite configuration.
  - Ensures navigation uses the canonical URL with a trailing slash.
  - Avoids hardcoding the deployment base path in multiple places.
- **Verification:**
  - Confirmed that the Catalog link generates `/rs-react-setup/`.
  - Confirmed that page reload works correctly.
- **Status:** Completed.

### Session 107 — E2E Navigation and Persistence Verification

**Verified scenarios:**

- Application loads and displays the starting heading.
- Products can be added to the cart.
- Product quantities can be increased and decreased.
- Cart data persists across navigation and page reload.
- Application theme can be switched.

**Test configuration:**

- Playwright.
- API requests mocked using `page.route()`.
- Tests executed against the production build served by Vite Preview.

**Validation:**

- `pnpm e2e` — 5 tests passed.

**Status:** Completed.

### Session 108 — E2E Test Organization and CI Preparation

- Split the original `e2e/example.spec.ts` into feature-specific test files:
  - `e2e/catalog.spec.ts` — application loading.
  - `e2e/cart.spec.ts` — adding products, changing quantities, and cart persistence.
  - `e2e/theme.spec.ts` — switching the application theme.
- Extracted shared product mock data and page setup into `e2e/fixtures.ts`.
- Updated routing and catalog navigation configuration.
- Verified the production build and E2E tests locally.
- **Result:** All 5 Playwright E2E tests passed.
- **Status:** Completed locally; pending commit and GitHub Actions verification.

## Session 109: Move Product Loading to App Level

- **Decision:** Move product loading from `CatalogPage` to `App`.
- **Reasoning:**
  - Product data is required by both CatalogPage and CartPage.
  - Loading products at the App level ensures the catalog is available
    when the user opens or reloads the cart page directly.
  - Avoids duplicating product-loading logic across pages.
- **Supersedes:** Session 93, which assigned product loading to CatalogPage.
- **Result:** Product loading is now handled by App.
- **Validation:** Unit tests and production build passed.
- **Status:** Completed.

## Session 110: Update Tests for App-Level Product Loading

- **Decision:** Move product-loading lifecycle tests from CatalogPage to App.
- **CatalogPage tests:** Verify rendering only; initialize products directly in the store.
- **App tests:** Verify that App starts product loading with an AbortSignal
  and aborts the request on unmount.
- **Reasoning:** Tests should verify the responsibilities of the components
  after the architectural change.
- **Validation:**
  - `pnpm lint` — 0 warnings and 0 errors.
  - `pnpm build` — passed.
  - `pnpm test` — 110 tests passed across 12 files.
- **Status:** Completed.
