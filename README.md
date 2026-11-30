# CampusStore

Mobile browsing app for everyday campus essentials including stationery, snacks, study gear, bottles, and room supplies.

## Current Features
- Root Stack navigation with Home and Explore native tabs
- Controlled search bar with clear button and query preview
- Dynamic `/category/[id]` route with category lookup and invalid ID fallback

## Getting Started

```bash
npm install
npx expo start
```

## Recent Changes
- Replaced category tap alerts with Expo Router stack navigation to `src/app/category/[id].tsx`.
