# Dynamic QR Code Management System — Production Deployment Guide

## 1. Backend Environment (`backend/.env`)

Copy `backend/.env.example` to `backend/.env` and configure production values:

```env
NODE_ENV=production
PORT=5000
PUBLIC_BASE_URL=https://api.yourmedicalstore.com
MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/madhav_medical_qr?retryWrites=true&w=majority
JWT_SECRET=<64-char-random-hex-secret>
JWT_EXPIRES_IN=1d
COOKIE_NAME=madhav_admin_token
CORS_ORIGINS=https://yourmedicalstore.com,https://www.yourmedicalstore.com
ALLOWED_REDIRECT_DOMAINS=yourmedicalstore.com,www.yourmedicalstore.com
ADMIN_NAME=Madhav Store Admin
ADMIN_EMAIL=admin@yourmedicalstore.com
ADMIN_PASSWORD=<StrongPassword123!>
```

> **Important:** `PUBLIC_BASE_URL` must be your publicly accessible HTTPS backend domain (never `localhost`). All printed QR codes encode `${PUBLIC_BASE_URL}/qr/<slug>`.

## 2. Create Initial Admin User

```bash
cd backend
npm install --omit=dev
npm run create-admin
npm start
```

Verify health endpoint:
`GET https://api.yourmedicalstore.com/health`

## 3. Frontend Environment (`.env.production`)

Set the backend API base URL in the frontend build environment:

```env
VITE_API_BASE_URL=https://api.yourmedicalstore.com
```

Then build the React app:

```bash
npm install
npm run build
```

Deploy `dist/` to your static host (Vercel, Netlify, Cloudflare Pages, Nginx, etc.) and access the admin dashboard at `/admin/login`.
