# DineCraft — Customer Site

DineCraft is a restaurant ordering system made of three parts: a customer
site, an admin panel and an API. This repository is the **customer site**,
where guests browse the menu, build a cart and place a delivery order.

## Features

- Menu loaded from the DineCraft API
- Search menu items by name
- Cart with quantity controls and running total (Redux Toolkit)
- Checkout form for delivery details (name, e-mail, phone, address, city,
  postal code)
- Order placement: the customer details and cart items are sent to the API,
  where staff see them in the admin panel
- Responsive layout built with Tailwind CSS

## Tech stack

- [Next.js](https://nextjs.org/) 14 (App Router) and React 18
- [Redux Toolkit](https://redux-toolkit.js.org/) and React Context for state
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
3. Start the development server:
   ```bash
   npm run dev
   ```
4. Open <http://localhost:3000>.

Other scripts: `npm run build`, `npm run start`, `npm run lint`.

The API base URL is set in `src/routes/apis.js`.

## Related parts

- **Admin panel** — staff manage categories, menu items and incoming orders.
- **API** — Node.js/Express service with MongoDB that serves the menu and
  stores orders.

## Ideas for later

- Browse the menu by category
- Search by toppings, size or price range
- Reviews and ratings
- Customer accounts with order history
