juulink

Minimal portfolio/gallery app for a tattoo artist. Built with React + Vite + TypeScript and deployed to Vercel.

Overview

- SPA entry: index.html → index.tsx → App.tsx
- Styling: Tailwind via CDN (no local config), custom fonts (Syne, Inter)
- Animation/icons: Framer Motion, Lucide
- Build tool: Vite 6 + TypeScript
- Deployment: Vercel (vercel.json included)

Getting started

Prerequisites

- Node.js 18+ (LTS recommended)
- npm (comes with Node). pnpm/yarn will also work if you prefer.

Install dependencies

```bash
npm install
```

Run in development

```bash
npm run dev
```

This starts Vite and serves the app. Open the URL printed in the terminal (usually http://localhost:5173).

Build for production

```bash
npm run build
```

Preview the production build locally

```bash
npm run preview
```

Project structure

- App.tsx — main application with gallery, admin panel, and UI logic
- index.tsx — React entry that mounts the app to #root
- index.html — document shell, Tailwind CDN and fonts setup
- types.ts — shared TypeScript types
- services/ — API or service helpers (if any are added later)
- vite.config.ts — Vite configuration
- vercel.json — Vercel deployment config
- favicon.png — site icon

Configuration notes

- Admin access password is defined in App.tsx as ADMIN_PASSWORD. Change it before deploying:
  - File: App.tsx
  - Constant: ADMIN_PASSWORD = "ink"
- Image uploads: the Admin dashboard supports uploading via ImgBB. You can paste your ImgBB API key in the dashboard; it is saved to localStorage as imgbb_key. Replace this flow with your preferred storage as needed.
- Tailwind is delivered via CDN in index.html. If you need advanced Tailwind features (plugins, custom config), migrate to a local Tailwind setup.

Deployment (Vercel)

1) Push this repository to GitHub/GitLab/Bitbucket.
2) In Vercel, create a new project and import the repo.
3) Framework preset: Vite
4) Build command: npm run build
5) Output directory: dist
6) Environment variables (optional): add any keys you need (e.g., for image hosting if you swap providers).

After deployment, Vercel will serve the built app from dist based on vercel.json.

Troubleshooting

- Blank page locally: ensure Node 18+ and try deleting node_modules and package-lock.json, then reinstall.
- Fonts/icons not showing: verify network access to Google Fonts and lucide-react CDN in index.html import map.
- Custom cursor looks off: it’s an inline SVG cursor in index.html; adjust the data URI as needed.

License

No license specified. If you plan to make this public, consider adding a LICENSE file.
