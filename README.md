# DineCraft — Customer Site

DineCraft is a restaurant ordering system made of three parts: a customer
site, an admin panel and an API. This repository is the **customer site**,
where guests browse the menu, build a cart and place a delivery order.

## Features

- Menu loaded from the DineCraft API
- Search menu items by name
- Cart with quantity controls (1-50 per item) and running total (Redux
  Toolkit); the cart is kept in sessionStorage, so a reload keeps it
- Checkout form for delivery details (title, name, e-mail, phone, address,
  city, postal code) and payment method (cash or card on delivery), with
  field-level validation
- Order placement in one request to the API; the API computes prices,
  delivery fee and total, and the confirmation shows the order number and
  the server total
- Responsive layout built with Tailwind CSS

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

Other scripts: `npm run build`, `npm run start`, `npm run lint`.

## Configuration

All variables are read at build time (`NEXT_PUBLIC_*`); see `.env.example`.

- `NEXT_PUBLIC_API_BASE_URL`: the DineCraft API, e.g.
  `https://<your-api-host>/api/v1`. Defaults to `http://localhost:4000/api/v1`
  for development; **every deployment must set it** to the new API URL.
  The API must list this site's origin in its `CORS_ORIGIN`.
- `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME`: menu images are shown only from
  `https://res.cloudinary.com/<cloud name>/image/upload/...`. Any other image
  URL, or an image that fails to load, shows a placeholder.
- `NEXT_PUBLIC_DELIVERY_FEE`: fee shown before ordering (default 150). The
  API decides the real fee and total.

The site and the API must be deployed together: this version sends the
customer details inside `POST /orders`.

## Related parts

- **Admin panel** — staff manage categories, menu items and incoming orders.
- **API** — Node.js/Express service with MongoDB that serves the menu and
  stores orders.

## Ideas for later

- Browse the menu by category
- Search by toppings, size or price range
- Reviews and ratings
- Customer accounts with order history
