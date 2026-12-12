# CampusStore

CampusStore is a React Native mobile browsing app built with Expo and Expo Router for everyday campus essentials: stationery, snacks, study gear, bottles and mugs, room supplies, and coffee & drinks.

## Getting Started

```bash
npm install
npx expo start
```

Type-check the project:

```bash
npx tsc --noEmit
```

## Navigation Flow

```text
Root Stack (src/app/_layout.tsx)
├── (tabs) (src/app/(tabs)/_layout.tsx)
│   ├── Home (src/app/(tabs)/index.tsx)
│   │   └── Tap CategoryCard -> router.push('/category/[id]', { id })
│   └── Explore (src/app/(tabs)/explore.tsx)
└── category/[id] (src/app/category/[id].tsx)
    ├── Valid ID + items -> Two-column FlatList of ProductCard items
    ├── Valid ID + 0 items -> ListEmptyComponent placeholder message
    └── Unknown ID -> "Category not found" screen with Back to Home action
```

## Folder Structure

```text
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
  data/
    categories.ts
    products.ts
```

## TypeScript Models

`src/data/categories.ts`

```ts
export type Category = {
  id: string;
  name: string;
  image: string;
};
```

`src/data/products.ts`

```ts
export type Product = {
  id: string;
  categoryId: string;
  name: string;
  price: number;
  quantity: string;
  image: string;
};
```

## Test Scenarios

| Scenario | Steps | Expected Outcome |
|---|---|---|
| Home search preview | Type `"notebook"` in the Home search bar, then tap `✕` | `"Searching for: notebook"` preview appears while typing; tapping `✕` clears the input and hides the preview |
| Tab switching | Switch between **Home** and **Explore** tabs | Both tabs render with safe-area headers and preserve layout |
| Category navigation | Tap each of the 6 category cards on Home | Opens `/category/[id]` in the root Stack with the matching header title and Back button |
| Two-column product grid | Open **Stationery** (`id: "1"`) or **Bottles & Mugs** (`id: "4"`) | Displays only products whose `categoryId` matches `id` in a 2-column `FlatList` with `ListHeaderComponent` count |
| ADD button action | Tap `ADD` on any `ProductCard` | Shows a product-specific alert (`Cart functionality for <name> is coming soon!`) |
| Valid empty category | Filter `categoryProducts` to `[]` on a valid category ID | Renders `ListEmptyComponent` (`No products available yet`) while preserving the category header |
| Unknown category ID | Navigate to `/category/999` | Renders the distinct `Category not found` view with a **Back to Home** button and fallback `Category` title |

## Screenshots

| Home | Category Products | Explore |
|---|---|---|
| ![Home screen](docs/screenshots/home.png) | ![Category products](docs/screenshots/category-products.png) | ![Explore tab](docs/screenshots/explore.png) |

| Empty Category State | Unknown Category Route |
|---|---|
| ![Empty category](docs/screenshots/empty-category.png) | ![Category not found](docs/screenshots/not-found.png) |

## Database Schema

CampusStore uses a PostgreSQL relational schema in Supabase (`database/schema.sql`) with a one-to-many relationship between `public.category` and `public.products`:

- `public.category`: stores campus aisles (`id` identity primary key, unique non-null `name`, non-null `image`, `created_at` timestamp).
- `public.products`: stores individual items (`id` identity primary key, non-null `name`, `category_id` foreign key referencing `public.category(id)` with `ON UPDATE CASCADE ON DELETE RESTRICT`, `quantity`, `price` with `CHECK (price >= 0)`, `image`, `stock` with `CHECK (stock >= 0)`, `is_available`, and `created_at`).
- Each category can have many products, while every product must reference an existing category. Deleting a category that still has linked products is blocked by `ON DELETE RESTRICT`.
- Row Level Security (RLS) is enabled on both `public.category` and `public.products` with no broad write policies.

## Seed Data & SQL Queries

- `database/seed.sql` populates 6 campus categories (`Stationery`, `Campus Snacks`, `Study Gear`, `Bottles & Mugs`, `Room Essentials`, `Coffee & Drinks`) and 15 products using `ON CONFLICT (name) DO NOTHING` and `WHERE NOT EXISTS` so a manually inserted Table Editor row (`Stationery`) is never duplicated when running batch seeds.
- Product counts per category: `Stationery` (3), `Campus Snacks` (3), `Study Gear` (3), `Bottles & Mugs` (2), `Room Essentials` (2), `Coffee & Drinks` (2).
- `database/queries.sql` covers full table listings, category-filtered reads, case-insensitive search (`ILIKE '%cup%'`), budget filter (`price < 100`) and ascending price sort, category `JOIN`, `LEFT JOIN` + `GROUP BY` product counts, and a targeted `UPDATE ... RETURNING` on `Spiral A4 Notebook`.

## API Security Model & Verification

CampusStore separates client access into three distinct layers (`database/permissions.sql`):

1. **Table exposure (Data API):** Exposes the `public` schema (`category` and `products`) over HTTPS REST endpoints.
2. **Operation privileges (`GRANT` / `REVOKE`):** Revokes all table privileges from `PUBLIC`, `anon`, and `authenticated`, then grants only `USAGE` on `public` and `SELECT` on `category` and `products`.
3. **Row-Level Security (`RLS`):** Keeps RLS enabled on both tables with `SELECT` policies (`USING (true)` on `category` and `USING (is_available = true)` on `products`) and no client write policies.

Only the Supabase project URL and publishable key (`apikey` header) are used by client requests. Database passwords and secret/service-role keys bypass RLS and never belong in client code or `.env` templates.

Redacted Data API verification (`<SUPABASE_URL>` and `<SUPABASE_PUBLISHABLE_KEY>`):

- `GET <SUPABASE_URL>/rest/v1/category?select=id,name&order=id.asc` (`apikey: <SUPABASE_PUBLISHABLE_KEY>`) -> `200 OK` (6 categories returned)
- `GET <SUPABASE_URL>/rest/v1/products?select=id,name,category_id,price&category_id=eq.1&order=id.asc` -> `200 OK` (3 Stationery products returned)
- `GET <SUPABASE_URL>/rest/v1/products?select=id,name,price&price=lt.100&order=price.asc` -> `200 OK` (5 products returned sorted ascending: `45.00` to `95.00`)
- `PATCH <SUPABASE_URL>/rest/v1/products?id=eq.3` (`{"price": 65}`) -> `401 Unauthorized` (`{"code":"42501","message":"permission denied for table products"}`), followed by `GET` confirming `price` remains `65.00`.

## Environment Setup

Copy `.env.example` to `.env` and fill in your Supabase project URL and publishable key:

```env
EXPO_PUBLIC_SUPABASE_URL=
EXPO_PUBLIC_SUPABASE_KEY=
```

`.env` is gitignored so credentials are never committed.

## Recent Changes
- Installed `@supabase/supabase-js` and created `utils/supabase.ts` using `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_KEY`.
- Moved `Category` into `src/types/category.ts` and updated `HomeScreen` to fetch live categories from Supabase with loading, error, and empty states.
- Intermediate note: `src/app/category/[id].tsx` temporarily retains local product records aligned with seeded database category IDs (`1, 3, 4, 5, 6, 7`) pending live product migration.
