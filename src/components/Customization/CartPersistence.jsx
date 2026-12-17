"use client";
import { useEffect, useRef } from "react";
import { useDispatch, useStore } from "react-redux";
import { restoreCart } from "@/src/redux/slices/cartSlice";

const CART_KEY = "dinecraftCart";

// Keeps the cart in sessionStorage so a reload (F5) or going back to the
// checkout keeps it; it is dropped when the tab closes. Restores after the
// first render so server and client HTML match.
export default function CartPersistence() {
  const dispatch = useDispatch();
  const store = useStore();
  const restored = useRef(false);

  useEffect(() => {
    try {
      const saved = window.sessionStorage.getItem(CART_KEY);
      if (saved) dispatch(restoreCart(JSON.parse(saved)));
    } catch {
      // Unreadable or blocked storage: start with an empty cart.
    }
    restored.current = true;

    let lastItems = store.getState().cart.cartItems;
    const save = () => {
      const items = store.getState().cart.cartItems;
      if (!restored.current || items === lastItems) return;
      lastItems = items;
      try {
        window.sessionStorage.setItem(CART_KEY, JSON.stringify(items));
      } catch {
        // Storage full or blocked: the cart still works for this page.
      }
    };
    save();
    return store.subscribe(save);
  }, [dispatch, store]);

  return null;
}
