import { handleRequest } from "./handleRequests";
import { createCustomer, createOrders, getCategories, getItems } from "./apis";
import axios from "axios";

// Orders
export const createOrdersData = async (orderData) => {
  const request = () => axios.post(createOrders, orderData);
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

//Customers
export const createCustomerData = async (customerData) => {
  const request = () => axios.post(createCustomer, customerData);
  return handleRequest(request);
};
