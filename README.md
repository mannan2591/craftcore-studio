# CraftCore Studio

A dark glassmorphism Minecraft resource hub and storefront built with **React**, **TypeScript**, **Vite**, **Tailwind CSS v4**, and **Supabase Auth**.

## Features

- **Public Homepage (`#/`)**: Animated glassmorphic landing page with 2-column hero, `Ctrl + K` search, **Browse by category** sidebar, 4-column catalog rows, YouTube showcase gallery + inline video modal, community reviews, FAQ accordion, and Discord links.
- **Role-Separated Pages**:
  - **User Storefront (`#/storefront`)**: Browse, filter (Category, Minecraft Version, Free/Premium, Sort), preview, share (`#/product/<id>`), and download Setups, Plugins, Maps, Configs, and Skripts. Regular users cannot upload or edit resources.
  - **Standalone Admin Console (`#/admin`)**: Dedicated multi-tab sidebar workspace for publishing/editing/deleting resources, managing YouTube showcase videos, editing all Homepage/Storefront text, reviews, FAQ, Discord invite URL, logo, background wallpaper, and live glass transparency/outline controls.
- **Auth & Google Login (`#/signin`, `#/signup`)**: Local auth fallback + ready-to-connect Supabase Email & Google OAuth (`@supabase/supabase-js`).

## Local Setup

```powershell
npm install
copy .env.example .env
npm run dev
```

## Build & Lint

```powershell
npm run build
npm run lint
```
