# PizzaHub (client)

PizzaHub is a pizza ordering and delivery platform. Customers find local pizza shops, browse their menus and order for the day they want. Restaurants (vendors) publish menu items and handle incoming orders, and an admin keeps an eye on users, menu items and payments.

This repo is the Next.js frontend. The API lives in a separate repo.

- Live site: https://pizzahub-dhaka.vercel.app
- Client repo: https://github.com/Md-Foisal/pizzahub-client
- Server repo: https://github.com/Md-Foisal/pizzahub-server

## Features

- Home page: a little shop door intro on the first visit, hero search (where + what), a pizza you can click slice by slice to open each category, featured items, categories, why choose us, how it works, vendor plans and reviews
- Dark / light mode with a candle toggle (blow it out for dark mode)
- Three roles: **customer**, **vendor** and **admin**, each with its own dashboard (sidebar, stat cards and charts)
- Sign up with email/password or Google. You pick vendor or customer when you sign up. Admins can't be created from sign up
- Password rules: at least 6 characters, one uppercase and one lowercase letter
- Browse menu is public: search by name, filter by category and location, sort by price (low to high / high to low), pagination, loading and empty states
- Item details page with multiple images, vendor info and an order form (delivery date, address, special note). Customer payment is a demo checkout, no real card is charged
- Vendors add, edit, delete and hide their menu items. Images are uploaded as files to ImgBB
- New items stay **pending** until an admin approves them, rejected items never show to customers
- Free plan allows 3 active items, **Premium ($19/month)** is unlimited, adds a Premium badge and puts the shop first in the featured section
- Premium is paid with **Stripe Checkout** and only turns on after Stripe's webhook confirms the payment (not from the success page)
- Vendors accept or reject pending orders, once. Customers can cancel their own pending orders
- Order details page with a status timeline
- Admin can search and filter users, block / unblock them, review menu items and see all transactions (read only)
- Profile settings for name, photo and restaurant name. Role and plan can't be changed from there
- Private routes are protected, and you can't open another role's dashboard by typing the URL
- Dark / light mode, toast messages everywhere (no `alert()`), custom 404 page
- Favorites: customers tap the heart on any pizza and find it later in their dashboard
- Reviews and ratings: customers can rate an item once their order is accepted, vendors can reply
- Restaurants page (`/vendors`) and a public page for every shop with a share button
- For shop owners: sales report (7 / 30 / 90 days, charts, CSV download), live badge for new orders, coupon codes, "sold out today" switch
- Order again: one click from an old order opens the order form with the address already filled
- Fully responsive

Optional features done: **dark/light toggle** and **order status timeline**.

## Tech stack

- [Next.js 16](https://nextjs.org) (App Router) + TypeScript
- Tailwind CSS v4 + [shadcn/ui](https://ui.shadcn.com) (radix)
- [Better Auth](https://better-auth.com) with the MongoDB adapter, Google OAuth and the JWT plugin
- `motion` (Framer Motion) for the home page animations
- `recharts` for dashboard charts
- `sonner` for toasts
- `zod` for form validation
- `lucide-react` icons, `next-themes` for dark mode
- `mongodb` driver (Better Auth stores users and sessions)

## Run it locally

You need Node 20+, a MongoDB database and the [server](https://github.com/Md-Foisal/pizzahub-server) running.

```bash
git clone https://github.com/Md-Foisal/pizzahub-client.git
cd pizzahub-client
npm install
cp .env.example .env.local   # then fill in the values
npm run dev
```

Open http://localhost:3000.

## Environment variables

```
BETTER_AUTH_URL          url of this app, e.g. http://localhost:3000
NEXT_PUBLIC_APP_URL      same url, used by the auth client
BETTER_AUTH_SECRET       any long random string
MONGODB_URI              mongodb connection string (same db as the server)
DB_NAME                  database name, pizzahub
GOOGLE_CLIENT_ID         google oauth client
GOOGLE_CLIENT_SECRET
IMGBB_API_KEY            used on the server side only, for image uploads
NEXT_PUBLIC_API_URL      url of the express api
```

Never commit `.env.local`, it's in `.gitignore`.

## How the challenge parts work

**Search and sorting.** The browse page keeps every filter in the URL (`/menu?search=hot&category=Meat%20Lovers&location=Brooklyn%2C%20New%20York&sort=price_desc&page=2`), so a reload or a shared link shows the same results. The page sends the same params to the API:

```
GET /api/menu?search=&category=&location=&sort=newest|price_asc|price_desc&page=1&limit=12
```

On the server, `search` is escaped and matched (case insensitive) against the item name, description, category and location, `category` and `location` are exact filters, and `sort` maps to `{ price: 1 }`, `{ price: -1 }` or `{ createdAt: -1 }`. Only approved items from vendors that aren't blocked come back. The search box waits 400ms after you stop typing before it calls the API.

**JWT verification.** Better Auth runs inside this Next app with the JWT plugin. When the frontend calls the API it first asks `/api/auth/token` for a short lived JWT (1 hour, cached in memory) and sends it as `Authorization: Bearer <token>`. The Express server checks that token with the public keys from `/api/auth/jwks` (using `jose`), checks issuer, audience and expiry, and returns **401** if anything is wrong. Then it loads the user from the database by id, because the role in the database is the only one it trusts. Blocked users get **403**, and role middleware returns **403** for the wrong role. Ownership is checked again on every update or delete, so a vendor can't touch another vendor's items or orders.

## Folder structure

```
src/
  app/            pages (App Router), api/auth and api/upload route handlers
  components/
    home/         landing page sections
    menu/         browse page, cards, item details, order dialog
    auth/         sign in, sign up, welcome, profile
    dashboard/    shell, sidebar, stat cards, charts, dialogs
    vendor/ customer/ admin/   dashboard pages for each role
  hooks/          useMe (current user from the api)
  lib/            auth, api helper, types, validation
  proxy.ts        sends logged out users to /signin
```
