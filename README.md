# CampusStore

CampusStore is a React Native mobile shopping application built with Expo, Expo Router, React Context, and Supabase for everyday campus essentials: stationery, snacks, study gear, bottles and mugs, room supplies, and coffee & drinks.

## Getting Started

1. Install dependencies:

```bash
npm install
```

2. Create a local `.env` from `.env.example` and add your own Supabase project URL and publishable key:

```env
EXPO_PUBLIC_SUPABASE_URL=
EXPO_PUBLIC_SUPABASE_KEY=
```

3. Provision a Supabase PostgreSQL project by running the scripts in `database/` inside the SQL Editor in order:
   - `database/schema.sql`
   - `database/seed.sql`
   - `database/permissions.sql`

4. For local development signup testing without an email server, configure your development Supabase project under **Authentication → Sign In / Providers → Email** (keep **Enable email provider** on and disable **Confirm email** only on the development project).

5. Verify TypeScript and start Expo:

```bash
npx tsc --noEmit
npx expo start -c
```

## Architecture, Navigation & State Flow

```text
Supabase (PostgreSQL + Auth)
  ├── Data API (SELECT for anon & authenticated) -> utils/supabase.ts
  └── Auth (AsyncStorage session + AppState refresh) -> utils/supabase.ts
        │
        ▼
Root Layout (src/app/_layout.tsx)
  └── CartProvider (src/context/CartContext.tsx: in-memory CartItem[], derived totals)
        └── Stack
              ├── (tabs)
              │     ├── Home (src/app/(tabs)/index.tsx)
              │     │     ├── Categories fetched from Supabase -> CategoryCard -> /category/[id]
              │     │     ├── FloatingCartBar -> /cart
              │     │     └── Account button -> /profile
              │     └── Explore (src/app/(tabs)/explore.tsx)
              ├── category/[id] (src/app/category/[id].tsx)
              │     ├── Promise.all: category.maybeSingle() + products.eq('category_id', id)
              │     ├── Two-column FlatList + ProductCard (ADD / - count +)
              │     └── FloatingCartBar -> /cart
              ├── cart (src/app/cart.tsx)
              │     └── FlatList of CartItemRow + derived total + Clear Cart confirmation
              ├── profile (src/app/profile.tsx)
              │     ├── useFocusEffect: getSession() -> absent? replace('/signup') : getUser()
              │     └── Sign Out (scope: 'local') -> clearCart() -> replace('/signup')
              └── signup (src/app/signup.tsx)
                    └── Sign Up / Sign In -> signUp() / signInWithPassword() -> replace('/profile')
```

## Authentication Flow

1. **Guest access:** Catalogue browsing on Home, Explore, `/category/[id]`, and `/cart` works without signing in.
2. **Account entry:** Tapping the account button (`CS`) on Home routes to `/profile`. `useFocusEffect` runs `supabase.auth.getSession()`; when no session exists, the screen replaces itself with `/signup` without flashing private data.
3. **Signup & Sign-In (`/signup`):**
   - Toggling between `Sign Up` and `Sign In` clears password fields and validation errors.
   - Trims full name and email while preserving exact password characters.
   - Prevents duplicate submissions while an Auth request is pending, clears passwords after success, and navigates via `router.replace('/profile')` only when a real `session` is returned. If email confirmation is enabled and no session is returned, an informational confirmation message is displayed instead.
4. **Protected Profile (`/profile`):** Calls `supabase.auth.getUser()` to verify the server-side user and displays `user_metadata.full_name`, `email`, initials, and formatted `created_at` (with safe fallbacks and separate retry/sign-in actions for network vs. session failures).
5. **Persistence & Logout:** Sessions persist across native restarts via `AsyncStorage` (`utils/supabase.ts`), with `AppState` managing foreground token auto-refresh (`src/app/_layout.tsx`). Signing out calls `supabase.auth.signOut({ scope: 'local' })`, clears the in-memory cart via `clearCart()`, and replaces the route with `/signup`.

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
    cart.tsx
    profile.tsx
    signup.tsx
  components/
    CartItemRow.tsx
    CategoryCard.tsx
    FloatingCartBar.tsx
    ProductCard.tsx
    app-tabs.tsx
    app-tabs.web.tsx
  context/
    CartContext.tsx
  types/
    cart.ts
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

`src/types/cart.ts`

```ts
export type CartItem = {
  product: Product;
  count: number;
};
```

Numeric database IDs and `price` values returned by Supabase are normalized to `string` and `number` before entering component state. `Product.quantity` stores the package size (such as `"200 pages"`), while `CartItem.count` tracks the selected basket quantity.

## Database Schema & Security Model

- `public.category` (`id` identity PK, unique `name`, `image`, `created_at`) has a one-to-many relationship with `public.products` (`id` identity PK, `category_id` FK referencing `public.category(id)` with `ON UPDATE CASCADE ON DELETE RESTRICT`, `name`, `quantity`, `price` with `CHECK (price >= 0)`, `image`, `stock` with `CHECK (stock >= 0)`, `is_available`, `created_at`).
- `database/permissions.sql` revokes write access from `PUBLIC`, `anon`, and `authenticated`, grants `SELECT` on both catalogue tables, and enforces RLS `SELECT` policies (`USING (true)` on `category`, `USING (is_available = true)` on `products`).
- Only `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_KEY` (publishable key) are used in client code via `.env` (excluded in `.gitignore`). Database passwords and secret/service-role keys are never committed or bundled.

Redacted API verification (`<SUPABASE_URL>`, `<SUPABASE_PUBLISHABLE_KEY>`):

- `GET <SUPABASE_URL>/rest/v1/category?select=id,name&order=id.asc` (`anon`) -> `200 OK` (6 rows)
- `GET <SUPABASE_URL>/rest/v1/products?select=id,name,category_id,price&category_id=eq.1` (`anon`) -> `200 OK` (3 Stationery rows)
- `GET <SUPABASE_URL>/rest/v1/products?select=id,name,price&price=lt.100&order=price.asc` (`anon`) -> `200 OK` (5 rows, `45.00` to `95.00`)
- `PATCH <SUPABASE_URL>/rest/v1/products?id=eq.3` (`anon`) -> `401 Unauthorized` (`42501: permission denied for table products`)
- `GET <SUPABASE_URL>/rest/v1/products?select=id,name,price&limit=2` (`authenticated` bearer token) -> `200 OK`
- `PATCH <SUPABASE_URL>/rest/v1/products?id=eq.3` (`authenticated` bearer token) -> `403 Forbidden` (`42501: permission denied for table products`)

## Known Limitations

- The basket lives in memory only (`CartContext`) and intentionally resets on a cold app restart or sign-out; no checkout, order creation, or payment processing is implemented.
- Development session persistence uses `AsyncStorage`, which is convenient for development but not a hardened production secret store.
- Product and category photos load from external HTTPS URLs; `CategoryCard`, `ProductCard`, and `CartItemRow` render a two-letter fallback tile if an image fails to load.
- The Home search bar shows a live query preview rather than filtering backend records.

## Integrated Test Matrix

| Scenario | Verified Check | Observed Outcome |
|---|---|---|
| Live catalogue & search | Loaded Home, searched `"notebook"`, cleared with `✕` | 6 categories rendered from Supabase; search preview updated and cleared cleanly |
| Cart add & stepper sync | Added `Sea Salt Kettle Chips` (₹45) to `2` in `/category/3`, opened `/cart` | `ProductCard`, `FloatingCartBar` (`2 items`, `₹90.00`), and `/cart` matched; odd-count grid kept equal card widths |
| Remove & clear cart | Removed items / confirmed `Clear Cart` on `/cart` | Empty state (`Start Shopping`) appeared, totals cleared, and `FloatingCartBar` hid |
| Guest route guard | Clicked `CS` on Home while logged out | Redirected directly to `/signup` without exposing private UI |
| Invalid credentials | Tested wrong password via Auth endpoint | Returned `400` (`Invalid login credentials`) without creating a session |
| Two-user auth & logout isolation | Signed in as User 1 (`Aarav Mehta`), added item (`₹65.00`), signed out on `/profile`, signed in as User 2 (`Riya Sharma`) | Sign Out redirected to `/signup` and cleared the cart; User 2's profile displayed only `Riya Sharma` and empty cart on Home |
| Invalid category & missing config | Opened `/category/999`; verified `!supabase` guard in code | `/category/999` showed `"Category not found"` with `Back to Home`; missing `.env` renders configuration error |
| TypeScript & iOS bundle | Ran `npx tsc --noEmit` and `npx expo export --platform ios` | Passed with 0 TypeScript errors and bundled 1574 iOS modules cleanly |

## Screenshots

| Home (Live Categories) | Category Products (Odd-Count Grid) | Explore |
|---|---|---|
| ![Home screen](docs/screenshots/home.png) | ![Category products](docs/screenshots/category-products.png) | ![Explore tab](docs/screenshots/explore.png) |

| Empty Category State | Unknown Category Route |
|---|---|
| ![Empty category](docs/screenshots/empty-category.png) | ![Category not found](docs/screenshots/not-found.png) |

## Recent Changes
- Fixed web bottom tab bar layout in `src/components/app-tabs.web.tsx` so it no longer overlaps the Home header and `Open account` button, and aligned the `/signup` submit button `accessibilityLabel` with its visible label.
- Completed end-to-end verification across guest browsing, cart state, live Supabase Auth (`signUp`, `signInWithPassword`, `getSession`, `getUser`, `signOut`), authenticated RLS checks, and two-account isolation.
- Finalized `README.md` with full setup, architecture diagram, auth flow, TypeScript models, redacted API evidence, known limitations, and observed test matrix.
