import { createSlice } from "@reduxjs/toolkit";

// Same limits as the API. Prices here are for display only: the API
// recomputes every price and the total when the order is placed.
export const MAX_QUANTITY = 50;
export const MAX_CART_LINES = 20;
const ID_PATTERN = /^[0-9a-fA-F]{24}$/;

// Sums in paisa so the displayed total has no floating-point drift.
const totalOf = (cartItems) =>
  cartItems.reduce(
    (sum, item) => sum + Math.round(item.price * 100) * item.quantity,
    0
  ) / 100;

const toCartLine = (item, quantity) => ({
  _id: item._id,
  name: item.name,
  price: item.price,
  imageUrl: item.imageUrl,
  quantity,
});

// Validates a cart read back from sessionStorage; anything malformed is
// dropped instead of trusted.
export const sanitizeCart = (value) => {
  if (!Array.isArray(value)) return [];
  const seen = new Set();
  const lines = [];
  for (const item of value) {
    if (
      item &&
      typeof item._id === "string" &&
      ID_PATTERN.test(item._id) &&
      !seen.has(item._id) &&
      typeof item.name === "string" &&
      typeof item.price === "number" &&
      Number.isFinite(item.price) &&
      item.price > 0 &&
      Number.isInteger(item.quantity) &&
      item.quantity >= 1 &&
      item.quantity <= MAX_QUANTITY &&
      lines.length < MAX_CART_LINES
    ) {
      seen.add(item._id);
      lines.push(
        toCartLine(
          { ...item, imageUrl: typeof item.imageUrl === "string" ? item.imageUrl : "" },
          item.quantity
        )
      );
    }
  }
  return lines;
};

// Reducers are pure: no confirm dialogs or other side effects here.
const cartSlice = createSlice({
  name: "cart",
  initialState: {
    cartItems: [],
    totalAmountItems: 0,
  },
  reducers: {
    addToCart(state, action) {
      const newItem = action.payload;
      const existing = state.cartItems.find((item) => item._id === newItem._id);
      if (existing) {
        if (existing.quantity < MAX_QUANTITY) existing.quantity += 1;
      } else if (state.cartItems.length < MAX_CART_LINES) {
        state.cartItems.push(toCartLine(newItem, 1));
      }
      state.totalAmountItems = totalOf(state.cartItems);
    },

    increaseQuantity(state, action) {
      const item = state.cartItems.find((line) => line._id === action.payload);
      if (item && item.quantity < MAX_QUANTITY) item.quantity += 1;
      state.totalAmountItems = totalOf(state.cartItems);
    },

    decreaseQuantity(state, action) {
      const item = state.cartItems.find((line) => line._id === action.payload);
      if (item && item.quantity > 1) item.quantity -= 1;
      state.totalAmountItems = totalOf(state.cartItems);
    },

    calculateTotalAmount(state) {
      state.totalAmountItems = totalOf(state.cartItems);
    },

    deleteCartItem(state, action) {
      state.cartItems = state.cartItems.filter((item) => item._id !== action.payload);
      state.totalAmountItems = totalOf(state.cartItems);
    },

    clearCart(state) {
      state.cartItems = [];
      state.totalAmountItems = 0;
    },

    restoreCart(state, action) {
      state.cartItems = sanitizeCart(action.payload);
      state.totalAmountItems = totalOf(state.cartItems);
    },
  },
});

export const {
  addToCart,
  increaseQuantity,
  decreaseQuantity,
  deleteCartItem,
  calculateTotalAmount,
  clearCart,
  restoreCart,
} = cartSlice.actions;
export const selectCartItems = (state) => state.cart.cartItems;
export const selectTotalAmountItems = (state) => state.cart.totalAmountItems;

export default cartSlice.reducer;
