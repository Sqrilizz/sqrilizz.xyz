# Sqrilizz Portfolio

Personal portfolio for Sqrilizz — a single-page React app with a seasonal theme,
a GitHub activity graph, Discord presence and an interactive sticker guestbook.

## Stack

- Vite + React 18
- Tailwind CSS
- framer-motion
- i18next (English / Russian)
- Vercel Edge Functions + Vercel KV (Upstash Redis)

## Setup

```bash
npm install
npm run dev
```

Build and preview:

```bash
npm run build
npm run preview
```

## Project layout

```
src/
  components/
    sections/   page sections (hero, about, projects, setup, guestbook, contact)
    guestbook/  sticker board, composer, toasts, API client
    ui/         weather, Discord presence, GitHub graph, snowfall, lights
  config/       Discord and GitHub/Modrinth settings
  context/      seasonal theme provider
  hooks/        age and media-query hooks
  locales/      en.json / ru.json
api/
  guestbook.js  sticker board API (Vercel Edge + KV)
  visitor.js    visitor counter API
```

## Configuration

- `src/config/discord.js` — Discord user id and Lanyard endpoints
- `src/config/projects.js` — GitHub/Modrinth usernames, exclusions, fallbacks
- `src/components/sections/SetupSection.jsx` — hardware, software, languages
- `src/locales/*.json` — UI copy
- `index.html` — meta tags, OG image, Discord embed

## Seasonal theme

The winter theme turns on automatically from December 1 to January 15. It adds
snowfall, a light garland, warm accents and a new-year countdown. Use the
snowflake button in the footer to turn it on or off at any time; the choice is
saved in `localStorage` under `sqrilizz:season-theme`.

## Sticker guestbook

Notes are stored in Vercel KV. The section works as a draggable board on desktop
and as a readable feed on mobile. Only the author can move, edit or delete a note
(the secret is kept in `localStorage`). The API validates length, blocks links
and slurs, rate-limits posts and deduplicates likes by IP.

Old notes are migrated from the previous Redis list automatically on the first
request after deployment.

### Environment

Create `.env.local` for local development if you want to use a real KV store:

```env
KV_REST_API_URL=
KV_REST_API_TOKEN=
```

Without KV the guestbook falls back to an in-memory store, which is enough for
local UI work but resets when the dev server restarts.

## Deploy

Deployed on Vercel. `vercel.json` contains security headers, CSP and SPA
rewrites.
