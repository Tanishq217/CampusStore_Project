# CampusStore

Mobile browsing app for everyday campus essentials including stationery, snacks, study gear, bottles, and room supplies.

## Current Features
- Root Stack navigation with Home and Explore native tabs
- Controlled search bar with clear button and query preview
- Dynamic `/category/[id]` route displaying filtered category products
- Reusable `CategoryCard` and `ProductCard` components with typed props and callbacks

## Getting Started

```bash
npm install
npx expo start
```

## Recent Changes
- Added typed `Product` catalog in `src/data/products.ts`, `ProductCard` component, category filtering, and product-specific ADD alerts.
