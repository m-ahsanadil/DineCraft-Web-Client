"use client";
import { Navbar, CarouselBanner, ItemList } from "@/src/components";
import { CartPersistence } from "@/src/components/Customization";
import store from "@/src/redux/store/store";
import { Provider } from "react-redux";

export default function Page() {
  return (
    <>
      <Provider store={store}>
        <CartPersistence />
        <Navbar />
        <CarouselBanner />
        <ItemList />
      </Provider>
    </>
  );
}
