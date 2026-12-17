// BASE URL of the DineCraft API. Set NEXT_PUBLIC_API_BASE_URL for every
// deployment (it is read at build time); the default is a local API for
// development.
export const BASE_URI =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:4000/api/v1";

// 1. Orders (customer and items are sent together)
export const createOrders = `${BASE_URI}/orders`;

// 2. Items
export const getItems = `${BASE_URI}/item`;

// 3. Categories
export const getCategories = `${BASE_URI}/categories`;

// 4. Customers
export const createCustomer = `${BASE_URI}/orders/customer`;
