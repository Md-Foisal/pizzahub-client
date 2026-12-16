# PizzaHub (client)

PizzaHub is a pizza ordering and delivery platform. Customers find local pizza shops, browse their menus and order for the day they want. Restaurants (vendors) publish menu items and handle incoming orders, and an admin keeps an eye on users, menu items and payments.

This repo is the Next.js frontend. The API lives in a separate repo.

- Live site: https://pizzahub-dhaka.vercel.app
- Demo video: https://youtu.be/xIaD8_WPDvQ
- Client repo: https://github.com/Md-Foisal/pizzahub-client
- Server repo: https://github.com/Md-Foisal/pizzahub-server

## Screenshots

| | |
|---|---|
| ![Shop door intro](docs/door.webp) The door you push open on the first visit | ![Home page](docs/home.webp) Home, every slice opens a category |
| ![Home page in dark mode](docs/home-dark.webp) Dark mode, with the candle lit | ![Browse menu](docs/menu.webp) Browse menu with search and filters |
| ![Order timeline](docs/order-timeline.webp) A customer following an order | ![Sales report](docs/vendor-report.webp) Sales report for shop owners |
| ![Profile page](docs/profile.webp) A profile is a table laid for you | ![Shop page](docs/shop.webp) The same table on top of a shop page |

## How it fits together

```mermaid
flowchart LR
  browser([Browser])
  subgraph here["this repo"]
    next["Next.js app<br/>pages + Better Auth"]
  end
  subgraph there["server repo"]
    api["Express API<br/>roles, orders, coupons"]
  end
  db[(MongoDB)]
  stripe[Stripe]

  browser -- "pages, sign in, get a JWT" --> next
  browser -- "data, with the JWT" --> api
  next -- "users, sessions, keys" --> db
  api -- "checks the JWT with its public keys" --> next
  api -- "menu, orders, transactions" --> db
  browser -- "pays for Premium" --> stripe
  stripe -- "webhook" --> api
```

The browser talks to both apps directly. The Next.js app signs you in and hands out a short lived token, the Express API checks it and does the rest.

## Features

- Home page: a little shop door intro on the first visit, hero search (where + what), a pizza you can click slice by slice to open each category, featured items, categories, why choose us, how it works, vendor plans and reviews
- Dark / light mode with a candle toggle (light it for dark mode, blow it out for light mode)
- Three roles: **customer**, **vendor** and **admin**, each with its own dashboard (sidebar, stat cards and charts)
- Sign up with email/password or Google. You pick vendor or customer when you sign up. Admins can't be created from sign up
- Password rules: at least 6 characters, one uppercase and one lowercase letter
- Browse menu is public: search by name, filter by category and location, sort by price (low to high / high to low), pagination, loading and empty states
- Item details page with multiple images, vendor info and an order form (delivery date, address, special note). Customers pay with a demo card (nothing is charged) or **cash on delivery**, and the shop sees how much to collect at the door
- Vendors add, edit, delete and hide their menu items. Images are uploaded as files to ImgBB
- New items stay **pending** until an admin approves them, rejected items never show to customers
- Free plan allows 3 active items, **Premium ($19/month)** is unlimited, adds a Premium badge and puts the shop first in the featured section
- Premium is paid with **Stripe Checkout** and only turns on after Stripe's webhook confirms the payment (not from the success page)
- Vendors accept or reject pending orders, once. Customers can cancel their own pending orders
- Order details page with a status timeline
- Admin can search and filter users, block / unblock them, review menu items and see all transactions (read only)
- Profile settings for name, photo and cover, a delivery address for customers, and the restaurant name and a short intro for vendors. Role and plan can't be changed from there
- Private routes are protected, and you can't open another role's dashboard by typing the URL
- Toast messages everywhere (no `alert()`), custom 404 page
- Fully responsive
- Shared links look good: every pizza and every shop gets its own preview picture with the photo, name and price. Item pages need a login, so the sign in page a guest lands on carries the preview for that pizza
- `sitemap.xml` with all the shops, and `robots.txt`

## Extra features (beyond the assignment) and why I added them

The assignment asks for at least 2 optional features. I went a bit further, because I wanted PizzaHub to feel like something a real pizza shop owner would actually want to use, not just a class project.

**For customers**
- **Favorites** - tap the heart on any pizza, find it later under Dashboard > Favorites. People order the same few pizzas again and again, this saves them the search.
- **Reviews and ratings** - a customer can rate an item (1-5 stars + comment) only after the shop accepted their order, one review per item. So the ratings come from real orders, not random people.
- **Order again** - from My Orders, one click opens the order form with the old address and note already filled. Repeat orders are where most of the money is for a food shop.
- **Restaurants page** (`/vendors`) - every shop gets its own public page with its items, rating, delivery areas and Premium badge.

**For shop owners (vendors)**
- **Sales report** - revenue, orders and acceptance rate for the last 7 / 30 / 90 days, a revenue chart, busiest days of the week, top selling items, and a CSV download. Owners can see what sells and when to keep more staff.
- **New order badge** - the sidebar shows a red count of pending orders and pops a toast when a new one comes in, so no order sits waiting.
- **Reply to reviews** - vendors can answer a review (and edit or remove the reply). Answering bad reviews politely builds trust.
- **Coupon codes** - vendors make their own codes (5-50% off, optional expiry, on/off switch). Customers apply them in the order form. The discount is calculated on the server, the browser can't fake it.
- **Sold out today** - when the dough or toppings run out, the vendor flips one switch instead of deleting the item. It shows "Sold out today" and can't be ordered, and comes back by itself the next day.
- **Share shop link** - one click copies the shop page link, easy to post on Facebook or WhatsApp.

**Look and feel**
- A small shop door that opens on the first visit, a candle that you light for dark mode, and a pizza on the home page where every slice opens a category.
- After an order the pizza box closes and leaves on a scooter, while the orders page opens behind it.
- The same scooter rides to the current step on the order page.
- The order card on the home page is a whole trip: a rider with a stack of pizzas leaves the pizzeria and rides down the street to the customer's door. The road is the progress bar, and the windows light up at night.
- Day and night change slowly: the dark sinks from the top when you light the candle, and the morning rises from the bottom when you blow it out.
- The latest reviews hang from an order rail on the home page and sway a little, as if the door just opened.
- Open an item from the menu and its card photo grows into the big one.
- Messages pop up as torn kitchen slips with a rubber stamp, order status is a stamp too, and Premium shops get a window sticker.
- Each place has its own light: lamps over the menu, sun through the window at the shops, an evening glow at sign in, and a plain back office.
- Profile lines are plain text. Click one and only that line opens, Enter saves it, Escape puts it back.
- A profile is a table laid for you: your photo on the plate, a name card, and a cover you pick: a drawn tablecloth, one of four ready photos (from Unsplash), or your own photo. Photos can be moved and zoomed before saving. Vendors get the same table on top of their shop page.
- Customers can save a delivery address, the order form fills it in.
- The animations stay off when the device asks for reduced motion.

All five optional features are done: **dark/light toggle**, **order status timeline**, **favorites / wishlist**, **reviews and ratings**, and an **email to the customer** when the shop accepts or rejects an order. The demo accounts don't have a real inbox, so sign in with Google to get the email.

To test payments use the Stripe test card `4242 4242 4242 4242` with any future date, any CVC and any ZIP.

## Tech stack

- [Next.js 16](https://nextjs.org) (App Router) + TypeScript
- Tailwind CSS v4 + [shadcn/ui](https://ui.shadcn.com) (radix)
- [Better Auth](https://better-auth.com) with the MongoDB adapter, Google OAuth and the JWT plugin
- `motion` (Framer Motion) for the animations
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

## Tests

```bash
npm run lint
npm run typecheck
npm test            # form rules and small helpers
npm run test:site   # builds the site and opens the real pages against a fake api
```

`test:site` checks that private pages send guests to sign in, and that the link previews, sitemap and robots are right. Neither needs a database or keys. GitHub Actions runs all four on every push. The order, coupon and role rules are tested in the server repo, because that's where they live.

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
    auth/         sign in, sign up, welcome
    profile/      profile page, covers, photo cropper
    vendors/      restaurants list and shop pages
    layout/ shared/   navbar, footer, door, candle, small shared parts
    dashboard/    shell, sidebar, stat cards, charts, dialogs
    vendor/ customer/ admin/   dashboard pages for each role
  hooks/          useMe (current user from the api)
  lib/            auth, api helper, types, validation, link preview pictures
  proxy.ts        sends logged out users to /signin
```
