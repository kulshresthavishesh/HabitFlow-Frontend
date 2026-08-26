# HabitFlow — React Frontend

Same premium HUD-inspired command-center design as the vanilla JS version,
rebuilt in React + Vite. Uses the same mock data, same API-layer pattern,
same CSS design system — just componentized with hooks and React Router.

## Running it locally

```bash
npm install
npm run dev
```

Open `http://localhost:5173`.

## Building for production

```bash
npm run build   # outputs to dist/
npm run preview # serve the production build locally to sanity-check it
```

## Project structure

```
habitflow-react/
├── index.html            Vite entry HTML (fonts, #root mount point)
├── vite.config.js
├── .env.example           Copy to .env to point at a real backend
│
└── src/
    ├── main.jsx            React root + global CSS import
    ├── App.jsx             Router setup, providers, routes
    │
    ├── styles/             Same design system as the vanilla version
    │   ├── index.css         Aggregates all stylesheets below, in order
    │   ├── variables.css      Design tokens (colors, type, spacing)
    │   ├── base.css           Reset, typography
    │   ├── components.css     Shared component classes (cards, buttons…)
    │   ├── landing.css
    │   ├── dashboard.css
    │   ├── settings.css
    │   └── responsive.css
    │
    ├── api/                 ← THE LAYER YOU SWAP FOR YOUR REAL BACKEND
    │   ├── api.js             fetch wrapper, reads Vite env vars
    │   ├── habitsApi.js
    │   ├── progressApi.js
    │   └── reportsApi.js
    │
    ├── data/
    │   ├── mockData.js        Deterministic seed data
    │   └── store.js           localStorage-backed mock persistence
    │
    ├── context/
    │   ├── ToastContext.jsx   Toast notifications via React context
    │   └── ModalContext.jsx   Modal open/close controller
    │
    ├── components/
    │   ├── AppShell.jsx       Sidebar + topbar + mobile tab bar (layout route)
    │   ├── HabitCard.jsx
    │   ├── HabitFormModal.jsx
    │   ├── ConfirmModal.jsx
    │   ├── ProgressRing.jsx   Signature animated ring
    │   ├── StatsCard.jsx
    │   └── charts/            Chart.js wrapped as React components
    │
    ├── pages/                 One component per route
    │   ├── Landing.jsx         /
    │   ├── Dashboard.jsx       /dashboard
    │   ├── Habits.jsx          /habits
    │   ├── Weekly.jsx          /progress/weekly
    │   ├── Monthly.jsx         /progress/monthly
    │   ├── Reports.jsx         /reports
    │   └── Settings.jsx        /settings
    │
    └── utils/
        └── helpers.js          Dates, formatting, animation helpers
```

## Connecting your real Express backend

1. Copy `.env.example` to `.env`
2. Set:
   ```
   VITE_API_BASE_URL=https://your-backend.onrender.com/api
   VITE_USE_MOCK=false
   ```
3. Restart the dev server (Vite only reads `.env` on startup) — or just
   rebuild for production, since Vite bakes these in at build time.

That's it — `habitsApi.js`, `progressApi.js`, and `reportsApi.js` already
call the real `fetch()` requests against your exact route list, with JWT
auth headers read from `localStorage("habitflow_token")`.

## Deploying to Vercel

1. Push this project to GitHub (make sure `habitflow-react` — the folder
   containing `package.json` — is set as the **Root Directory** in Vercel's
   project settings if it's a subfolder of your repo).
2. Vercel auto-detects Vite. Framework preset should read "Vite".
3. Under **Project Settings → Environment Variables**, add:
   - `VITE_API_BASE_URL` = your backend URL + `/api`
   - `VITE_USE_MOCK` = `false`
4. Redeploy.

Because these are build-time variables (Vite bakes `import.meta.env.*` into
the bundle at build), you must **redeploy** after changing them — just
saving the variable in Vercel's dashboard doesn't update an already-built
deployment.

## What's mock vs. real right now

Same as the vanilla version: habits and daily records persist to
`localStorage` so the whole app is fully interactive with zero backend.
Auth isn't implemented on the frontend (per your original brief — the
backend owns auth); `getCurrentUser()` reads a display name from
`localStorage`, editable on the Settings page, as a stand-in for a real
logged-in user.
