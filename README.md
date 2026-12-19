# Wasel — delivery platform (demo)

Wasel is a four-sided delivery platform demo: a customer app, a store panel, a courier app and an admin dashboard, all in one React app on an Express API.

**Live demo:** https://wasel-delivery.onrender.com

> Demo project built as a portfolio piece. Data is seeded in memory (or MongoDB when `MONGODB_URI` is set) and resets when the server restarts. Free Render tier sleeps after inactivity, so the first load can take 30–60 seconds.

## Demo accounts

All demo accounts use the password `123456`.

| Role | Phone | Name |
| --- | --- | --- |
| Customer | 01000000001 | أسامة عاطف |
| Store (مطعم البركة) | 01000000002 | مطعم البركة |
| Courier | 01000000003 | كريم محمود |
| Admin | 01000000009 | إدارة واصل |

The login screen lists them with one-tap sign-in.

## Features

- **Customer:** categories (food, pharmacy, grocery, drinks), store menu, cart, checkout (cash or card), live order tracking on a map with a status timeline, order history, Arabic/English switch.
- **Store:** new orders with accept/reject, order pipeline (accepted, preparing, ready), product availability toggle, daily sales and commission stats.
- **Courier:** available orders with distance and payout, accept, pickup, on the way, delivered, earnings history.
- **Admin:** platform KPIs, 7-day order chart, status distribution, top stores, all orders, stores with commission rates, couriers, commission report with CSV export.

## Stack

- React 18 + React Router + Vite
- Node.js + Express REST API, JWT auth with role guards, bcrypt password hashing
- Socket.IO for live order updates
- MongoDB (optional, via `MONGODB_URI`); seeded in-memory store otherwise

## Run locally

```bash
npm install
npm run build
npm start          # http://localhost:3000
# development:
npm run dev        # Vite dev server on :5173 proxying /api to :3000
node server.js     # API on :3000
```

## API

`POST /api/auth/login`, `GET /api/auth/me`, `GET /api/stores`, `GET /api/stores/:id`, `GET /api/products`, `POST /api/orders`, `GET /api/orders`, `GET /api/orders/:id`, `PATCH /api/orders/:id/status`, `POST /api/orders/:id/accept`, `PATCH /api/products/:id`, `GET /api/admin/overview`, `GET /api/admin/orders`, `GET /api/admin/stores`, `GET /api/admin/couriers`.

## Deploy

Render web service: build `npm install && npm run build`, start `node server.js`.

## Credits

Photography from Unsplash (free license), see `CREDITS.md`. Fonts: Cairo (SIL OFL) and Twemoji Mozilla (CC-BY 4.0).
