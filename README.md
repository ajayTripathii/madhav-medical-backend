# Madhav Medical Store — Full Project

Monorepo with three parts:

| Folder      | What it is                                       | Dev server / Port    |
| ----------- | ------------------------------------------------ | -------------------- |
| `frontend/` | Customer-facing website (React + Vite)           | `npm run dev` → 5173 |
| `admin/`    | Standalone Admin Panel for dynamic QR management | `npm run dev` → 5174 |
| `backend/`  | Express + MongoDB API (auth, QR, analytics)      | port 5001            |

## Routes

**Website:** `/`, `/about`, `/legal-documents`, `/weekly-stock` (supports `?category=`), `/contact`

**Admin panel:** `/login`, `/dashboard` (QR create/edit/toggle/delete, PNG/SVG download, scan analytics)

## Run locally

```powershell
# 1. Backend
cd backend && npm install && npm run dev      # API on :5001

# 2. Website
cd frontend && npm install && npm run dev     # :5173 (proxies /api to :5001)

# 3. Admin panel
cd admin && npm install && npm run dev        # :5174 (proxies /api to :5001)
```

## Build

`npm run build` inside `frontend/` or `admin/` produces a `dist/` folder.

## Where to edit (website)

- Opening hours: `frontend/src/data.js` → `schedule`
- Photos: `frontend/src/content.jsx`
- Logo: `frontend/src/components/Logo.jsx` and `frontend/public/favicon.svg`

Demo placeholders (licences, staff, prices, frontend-only contact form) must be replaced before going live.
