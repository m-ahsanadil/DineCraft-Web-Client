import { handleRequest } from "./handleRequests";
import { createOrders, getCategories, getItems } from "./apis";
import axios from "axios";

// Orders
// idempotencyKey identifies one checkout attempt (see src/lib/orderAttempt.js);
// the API needs to allow the Idempotency-Key header in CORS.
export const createOrdersData = async (orderData, { idempotencyKey } = {}) => {
  const config = idempotencyKey ? { headers: { "Idempotency-Key": idempotencyKey } } : undefined;
  const request = () => axios.post(createOrders, orderData, config);
  return handleRequest(request);
};

// Items
export const getItemsData = async () => {
  const request = () => axios.get(getItems);
  return handleRequest(request);
};

//Categories
export const getCategoriesData = async () => {
  const request = () => axios.get(getCategories);
  return handleRequest(request);
};
