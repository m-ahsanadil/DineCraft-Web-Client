"use client";
import { CustomerCheckout, Footer, Navbar } from "@/src/components";
import { CartPersistence, ToastProvider } from "@/src/components/Customization";
import store from "@/src/redux/store/store";
import React from "react";
import { Provider } from "react-redux";

export default function customerCheckout() {
  return (
    <Provider store={store}>
      <ToastProvider>
        <CartPersistence />
        <Navbar />
        <main id="main" tabIndex={-1} className="outline-none">
          <CustomerCheckout />
        </main>
        <Footer />
      </ToastProvider>
    </Provider>
  );
}
