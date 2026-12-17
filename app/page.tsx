"use client";
import { Navbar, Hero, ItemList, Footer } from "@/src/components";
import { CartPersistence, ToastProvider } from "@/src/components/Customization";
import store from "@/src/redux/store/store";
import { Provider } from "react-redux";

export default function Page() {
  return (
    <Provider store={store}>
      <ToastProvider>
        <CartPersistence />
        <Navbar />
        <main id="main" tabIndex={-1} className="outline-none">
          <Hero />
          <ItemList />
        </main>
        <Footer />
      </ToastProvider>
    </Provider>
  );
}
