# CampusStore

CampusStore is a React Native mobile browsing app built with Expo, Expo Router, and Supabase for everyday campus essentials: stationery, snacks, study gear, bottles and mugs, room supplies, and coffee & drinks.

## Getting Started

1. Install dependencies:

```bash
npm install
```

2. Create a local `.env` from `.env.example` and add your Supabase project URL and publishable key:

```env
EXPO_PUBLIC_SUPABASE_URL=
EXPO_PUBLIC_SUPABASE_KEY=
```

3. Provision the Supabase backend by running the scripts in `database/` inside your project's SQL Editor in order:
   - `database/schema.sql`
   - `database/seed.sql`
   - `database/permissions.sql`

4. Start Expo and type-check:

```bash
npx tsc --noEmit
npx expo start -c
```

## Architecture & Navigation Flow

```text
Supabase PostgreSQL (public.category & public.products)
        │  (HTTPS Data API · SELECT grants + RLS)
        ▼
utils/supabase.ts (@supabase/supabase-js client)
        │
        ├── Home (src/app/(tabs)/index.tsx)
        │     └── Fetches category rows -> renders CategoryCard grid -> router.push('/category/[id]', { id })
        └── Category (src/app/category/[id].tsx)
              └── Promise.all: category.eq('id', id).maybeSingle() + products.eq('category_id', id)
                    ├── Valid ID + items -> Two-column FlatList of ProductCard items (odd-row layout spacer)
                    ├── Valid ID + 0 items -> ListEmptyComponent message
                    └── Unknown ID -> "Category not found" screen with Back to Home action
```

## Folder Structure

```text
database/
  schema.sql
  seed.sql
  queries.sql
  permissions.sql
utils/
  supabase.ts
src/
  app/
    _layout.tsx
    (tabs)/
      _layout.tsx
      index.tsx
      explore.tsx
    category/
      [id].tsx
  components/
    CategoryCard.tsx
    ProductCard.tsx
    app-tabs.tsx
    app-tabs.web.tsx
  types/
    category.ts
    product.ts
.env.example
.gitignore
README.md
```

## TypeScript Models

`src/types/category.ts`

```ts
export type Category = {
  id: string;
  name: string;
  image: string;
};
```

`src/types/product.ts`

```ts
export type Product = {
  id: string;
  name: string;
  image: string;
  category_id: string;
  quantity: string;
  price: number;
};
```

Numeric database IDs and `price` values returned by Supabase are normalized to `string` and `number` respectively before rendering.

## Database Schema

CampusStore uses a PostgreSQL relational schema in Supabase (`database/schema.sql`) with a one-to-many relationship between `public.category` and `public.products`:

- `public.category`: stores campus aisles (`id` identity primary key, unique non-null `name`, non-null `image`, `created_at` timestamp).
- `public.products`: stores individual items (`id` identity primary key, non-null `name`, `category_id` foreign key referencing `public.category(id)` with `ON UPDATE CASCADE ON DELETE RESTRICT`, `quantity`, `price` with `CHECK (price >= 0)`, `image`, `stock` with `CHECK (stock >= 0)`, `is_available`, and `created_at`).
- Each category can have many products, while every product must reference an existing category. Deleting a category that still has linked products is blocked by `ON DELETE RESTRICT`.

## Seed Data & SQL Queries

- `database/seed.sql` populates 6 campus categories (`Stationery`, `Campus Snacks`, `Study Gear`, `Bottles & Mugs`, `Room Essentials`, `Coffee & Drinks`) and 15 products using `ON CONFLICT (name) DO NOTHING` and `WHERE NOT EXISTS` so a manually inserted Table Editor row (`Stationery`) is never duplicated when running batch seeds.
- Category counts: `Stationery` (3), `Campus Snacks` (3), `Study Gear` (3), `Bottles & Mugs` (2), `Room Essentials` (2), `Coffee & Drinks` (2).
- `database/queries.sql` covers full table listings, category-filtered reads, case-insensitive search (`ILIKE '%cup%'`), budget filter (`price < 100`) and ascending price sort, category `JOIN`, `LEFT JOIN` + `GROUP BY` product counts, and a targeted `UPDATE ... RETURNING` on `Spiral A4 Notebook`.

## API Security Model & Verification

CampusStore separates client access into three distinct layers (`database/permissions.sql`):

1. **Table exposure (Data API):** Exposes the `public` schema (`category` and `products`) over HTTPS REST endpoints.
2. **Operation privileges (`GRANT` / `REVOKE`):** Revokes all table privileges from `PUBLIC`, `anon`, and `authenticated`, then grants only `USAGE` on `public` and `SELECT` on `category` and `products`.
3. **Row-Level Security (`RLS`):** Keeps RLS enabled on both tables with `SELECT` policies (`USING (true)` on `category` and `USING (is_available = true)` on `products`) and no client write policies.

Only the Supabase project URL and publishable key (`apikey` header) are used by client requests. Database passwords and secret/service-role keys bypass RLS and never belong in client code or `.env` templates. `.env` is excluded via `.gitignore`.

Redacted Data API verification (`<SUPABASE_URL>` and `<SUPABASE_PUBLISHABLE_KEY>`):

- `GET <SUPABASE_URL>/rest/v1/category?select=id,name&order=id.asc` -> `200 OK` (6 categories returned)
- `GET <SUPABASE_URL>/rest/v1/products?select=id,name,category_id,price&category_id=eq.1&order=id.asc` -> `200 OK` (3 Stationery products returned)
- `GET <SUPABASE_URL>/rest/v1/products?select=id,name,price&price=lt.100&order=price.asc` -> `200 OK` (5 products returned sorted ascending: `45.00` to `95.00`)
- `PATCH <SUPABASE_URL>/rest/v1/products?id=eq.3` (`{"price": 65}`) -> `401 Unauthorized` (`{"code":"42501","message":"permission denied for table products"}`), followed by `GET` confirming `price` remains `65.00`.

## Known Limitations

- Product and category photos load from external HTTPS URLs; if an external host fails or the device is offline, `CategoryCard` and `ProductCard` render an inline two-letter fallback tile.
- The search bar displays a query preview and the `ADD` button opens a product-specific placeholder alert; cart state and backend search are outside the current scope.

## Test Scenarios

| Scenario | Steps | Expected Outcome |
|---|---|---|
| Live Home categories | Launch app with valid `.env` | Home fetches 6 categories from Supabase (`id` order) and renders the 3-column `CategoryCard` grid |
| Missing `.env` config | Clear `EXPO_PUBLIC_SUPABASE_*` variables | Home and Category screens display a readable configuration error without crashing |
| Home search preview | Type `"notebook"` in the Home search bar, then tap `✕` | `"Searching for: notebook"` preview appears while typing; tapping `✕` clears the input and hides the preview |
| Tab switching | Switch between **Home** and **Explore** tabs | Both tabs render with safe-area headers and preserve layout |
| Live category products | Open **Campus Snacks** (`id: "3"`, 3 items) or **Stationery** (`id: "1"`, 3 items) | Fetches category and filtered products via `Promise.all`; displays 2 equal-width cards per row with an invisible layout spacer on odd rows and accurate count (`3 items available`) |
| ADD button action | Tap `ADD` on any `ProductCard` | Shows a product-specific alert (`Cart functionality for <name> is coming soon!`) |
| Valid empty category | Open a category with zero available products | Renders `ListEmptyComponent` (`No products available yet`) while preserving the category header |
| Unknown category ID | Navigate to `/category/999` | Renders the distinct `Category not found` view with a **Back to Home** button and fallback `Category` title |

## Screenshots

| Home (Live Categories) | Category Products (Odd-Count Grid) | Explore |
|---|---|---|
| ![Home screen](docs/screenshots/home.png) | ![Category products](docs/screenshots/category-products.png) | ![Explore tab](docs/screenshots/explore.png) |

| Empty Category State | Unknown Category Route |
|---|---|
| ![Empty category](docs/screenshots/empty-category.png) | ![Category not found](docs/screenshots/not-found.png) |

## Cart State & Architecture

- **Provider placement:** `CartProvider` (`src/context/CartContext.tsx`) wraps the root `Stack` in `src/app/_layout.tsx` so cart state persists across tab switches, category navigation, and `/cart`.
- **State shape:** `cartItems: CartItem[]` where each `CartItem` stores `{ product: Product; count: number }`. `product.quantity` holds the catalog package size (for example, `"200 pages"` or `"750 ml"`), while `count` holds the selected basket quantity.
- **Action contracts:**
  - `addToCart(product)` increments `count` if `product.id` already exists or appends `{ product, count: 1 }` using functional `setCartItems((prev) => ...)`.
  - `decrementQuantity(productId)` reduces `count` by 1 and removes the row when `count` reaches `0` (unknown IDs are a no-op).
  - `removeFromCart(productId)` removes the matching row by `product.id`.
  - `clearCart()` resets `cartItems` to `[]`.
  - `getProductCount(productId)` returns the selected `count` (or `0` when absent).
- **Derived totals:** `totalItems` and `totalAmount` are computed directly from `cartItems` with `.reduce()` rather than stored in separate `useState` hooks.
- **In-memory persistence:** `cartItems` lives in React state in memory only, so a cold app restart resets the basket while leaving Supabase catalog tables untouched.

## Regression Matrix

| Area | Verification Check | Outcome |
|---|---|---|
| Cross-category cart sync | Add items from two categories, switch tabs, and navigate back | `ProductCard`, `FloatingCartBar`, and `CartScreen` stay in sync |
| Rapid stepper presses | Repeatedly tap `+` and `-` on `ProductCard` and `CartItemRow` | Functional state updates preserve exact counts without stale closures |
| Remove & clear safety | Remove one row, cancel `Clear Cart`, then confirm `Clear Cart` | Removing updates totals cleanly; confirming clears items, hides `FloatingCartBar`, and resets cards to `ADD` |
| Catalogue resilience | Open empty category, `/category/999`, and offline/missing `.env` states | Distinct empty, not-found, and error UIs render without mock fallbacks |
| Grid & accessibility | Inspect odd (`3`) and even (`2`) product grids and button labels | Equal-width cards, `₹` two-decimal totals, `hitSlop`, and descriptive `accessibilityLabel`s |

## Authentication & Session Lifecycle

- **Client persistence (`utils/supabase.ts`):** Uses `@react-native-async-storage/async-storage` with `persistSession: true`, `autoRefreshToken: true`, and `detectSessionInUrl: false` on native (`Platform.OS !== 'web'`).
- **Foreground token refresh (`src/app/_layout.tsx`):** Subscribes to `AppState` changes so `startAutoRefresh()` runs while the app is active and `stopAutoRefresh()` runs on background/cleanup.
- **Route protection (`src/app/profile.tsx`):** Checks `getSession()` on focus via `useFocusEffect`, verifies identity with `getUser()`, redirects guests to `/signup`, and runs `signOut({ scope: 'local' })` + `clearCart()` on logout so switching accounts never exposes a previous shopper's profile or basket.
- **Session vs. cart persistence:** Supabase Auth sessions persist locally across app restarts via `AsyncStorage` (convenient for development; production apps should pair this with encrypted OS keychain/SecureStore hardening), whereas the shopping basket stays in memory only and resets on cold restart or logout.

## Recent Changes
- Configured `AsyncStorage`-backed session persistence and `autoRefreshToken` in `utils/supabase.ts` plus `AppState` refresh lifecycle in `src/app/_layout.tsx`.
- Updated `src/app/profile.tsx` to re-verify sessions on focus, sign out with `scope: 'local'`, clear the in-memory cart, and redirect to `/signup`.
