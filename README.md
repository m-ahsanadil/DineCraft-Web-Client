# DineCraft — Customer Site

DineCraft is a restaurant ordering system made of three parts: a customer
site, an admin panel and an API. This repository is the **customer site**,
where guests browse the menu, build a cart and place a delivery order.

## Features

- Menu loaded from the DineCraft API, grouped by category, with a
  category filter and a search that matches anywhere in the dish name;
  clear loading, error (with Try again), empty and no-match states
- Cart with quantity controls (1-50 per item) and running total (Redux
  Toolkit); the cart is kept in sessionStorage, so a reload keeps it
- Checkout form for delivery details (title, name, e-mail, phone, address,
  city, postal code) and payment method (cash or card on delivery), with
  field-level validation
- Order placement in one request to the API; the API computes prices,
  delivery fee and total, and the confirmation shows the order number and
  the server total
- Safe ordering: a second submit while an order is being sent is ignored,
  and every checkout attempt sends one `Idempotency-Key` (a UUID) so a
  retried request cannot create a second order; a dish that left the menu
  is named at checkout with a button to remove it
- Keyboard and screen-reader friendly: skip link, visible focus, cart as a
  modal dialog, announced messages; responsive from 390px phones up

## Tech stack

- [Next.js](https://nextjs.org/) 14 (App Router) and React 18
- [Redux Toolkit](https://redux-toolkit.js.org/) for state
- [Axios](https://axios-http.com/) for API calls
- [Tailwind CSS](https://tailwindcss.com/) for styling

## Getting started

1. Clone the repository:
   ```bash
   git clone https://github.com/m-ahsanadil/DineCraft-Web-Client.git
   cd DineCraft-Web-Client
   ```
2. Install dependencies:
   ```bash
   npm ci
   ```
3. Copy `.env.example` to `.env.local` and adjust the values (see below).
4. Start the development server:
   ```bash
   npm run dev
   ```
5. Open <http://localhost:3000>.

Other scripts: `npm run build`, `npm run start`, `npm run lint`, and
`npm test` (unit tests with Node's built-in test runner, no extra
dependencies).

## Demo menu with photos

`seed/menu.json` describes a demo menu (3 categories, 8 dishes) and
`seed/images` holds a licensed photo for each dish (see `CREDITS.md`).
These files are not part of the site. `npm run seed:demo` uploads the
photos through the API's admin upload route (so they land in the shop's
image store, Vercel Blob or Cloudinary, whichever the API is configured
for) and creates the
categories and items that do not exist yet; existing names are skipped,
so it is safe to run again.

```bash
# 1. Dry run: checks the photos and the API, changes nothing
DINECRAFT_API_BASE_URL=https://<api-host>/api/v1 npm run seed:demo

# 2. Seed for real (admin access token from POST /admin/login)
DINECRAFT_API_BASE_URL=https://<api-host>/api/v1 \
DINECRAFT_ADMIN_TOKEN=<admin access token> \
npm run seed:demo -- --apply
```

- Credentials come only from the environment; the token is sent only to
  the API and never printed. Do not put real values in files.
- The API URL must use https (http is accepted only for localhost).
- Run it only against the shop you mean to fill with demo dishes.

## Configuration

All variables are read at build time (`NEXT_PUBLIC_*`); see `.env.example`.

- `NEXT_PUBLIC_API_BASE_URL`: the DineCraft API, e.g.
  `https://<your-api-host>/api/v1`. Defaults to `http://localhost:4000/api/v1`
  for development; **every deployment must set it** to the new API URL.
  The API must list this site's origin in its `CORS_ORIGIN`.
- `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` (optional): menu images are shown only
  from a public Vercel Blob store's `dinecraft/` folder
  (`https://<store id>.public.blob.vercel-storage.com/dinecraft/...`, no
  variable needed; the API accepts only its own store) and, when this is set,
  from `https://res.cloudinary.com/<cloud name>/image/upload/...`. Any other
  image URL, or an image that fails to load, shows a placeholder.
- `NEXT_PUBLIC_DELIVERY_FEE`: fee shown before ordering (default 150). The
  API decides the real fee and total.

The site and the API must be deployed together: this version sends the
customer details inside `POST /orders` and an `Idempotency-Key` header on
it. It requires the API version that accepts that header (allowed in its
CORS settings); an older API rejects the browser's request.

## Related parts

- **Admin panel** — staff manage categories, menu items and incoming orders.
- **API** — Node.js/Express service with MongoDB that serves the menu and
  stores orders.

## Design system

One palette, one type scale and one motion system, defined once in
`tailwind.config.ts` and `app/globals.css` and shared with the admin panel.

**Colours** (contrast ratios against the background they are used on; all
text pairs meet WCAG AA, 4.5:1):

| Token | Hex | Used for | Contrast |
| --- | --- | --- | --- |
| `cream-50` | `#FFF8EF` | page background | - |
| `ink-900` | `#2A1F1A` | main text | 15.2:1 on cream-50 |
| `ink-700` | `#5E4E44` | secondary text | 7.5:1 on cream-50 |
| `ink-500` | `#7A675B` | hints, field borders | 5.1:1 on cream-50 |
| `tomato-600` | `#B8321C` | primary buttons (white text) | 6.0:1 |
| `tomato-700` | `#962713` | hover, accent text | 8.1:1 with white |
| `saffron-400` | `#F2A93B` | accents, hero photo frame | 8.0:1 with ink-900 |
| `basil-900` on `basil-50` | `#1E4A27` / `#E6F2E4` | success | 8.8:1 |
| `danger-600` | `#B42318` | field errors | 6.2:1 on cream-50 |
| `danger-900` on `danger-50` | `#7A1A10` / `#FDECEA` | error panels | 9.3:1 |
| `focus` | `#1D4ED8` | 2px focus ring | 6.4:1 on cream-50 |

**Type:** Fraunces for headings and Inter for text, both self-hosted at
build time by `next/font`. Sizes follow Tailwind's scale (14, 16, 18, 20,
24, 30, 36, 48, 60 px); body text is 16 px.

**Spacing and layout:** Tailwind's 4 px grid; content is at most 72rem wide
with 16 px side padding on phones and 24 px from 768 px. Touch targets are
at least 40 px (main buttons 44 px).

**Motion** (personality: warm and smooth; tokens in `app/globals.css`):

| Token | Value | Used for |
| --- | --- | --- |
| `--motion-micro` | 160 ms | hover, press, badge bump |
| `--motion-element` | 280 ms | cards, drawer and dialogs entering |
| `--motion-exit` | 200 ms | anything leaving |
| `--motion-page` | 400 ms | the hero photo settling in, the confirmation check |
| `--motion-stagger` | 45 ms | per card in the menu grid (capped at 8) |
| `--motion-distance` | 12 px | entrance rise |
| `--ease-out` / `--ease-in` / `--ease-in-out` | custom cubic-beziers | entering / leaving / moving |

Only transform and opacity animate. Entrances are CSS-only, so content is
visible without scripts. With `prefers-reduced-motion: reduce` every
duration drops to near zero and loops stop.

**Images:** menu photos come from the API (Vercel Blob or Cloudinary). Without an allowed
image the card shows a designed placeholder. The home hero uses a licensed
photo from `public/images`; icons are self-made SVG. Every photo is listed
with its source, photographer and licence in `CREDITS.md`.

## Ideas for later

- Search by toppings, size or price range
- Reviews and ratings
- Customer accounts with order history
