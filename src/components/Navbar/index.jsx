"use client";
import { React, useState } from "react";
import Image from "next/legacy/image";
import { CartModal } from "..";
import { BrandLogo } from "../Customization";
import { useSelector } from "react-redux";
import { selectCartItems } from "@/src/redux/slices/cartSlice";

export default function Navbar() {
  const [isCartOpen, setIsCartOpen] = useState(false);
  const openCart = () => {
    setIsCartOpen(!isCartOpen);
  };
  const closeCart = () => {
    setIsCartOpen(false);
  };
  const cartItem = useSelector(selectCartItems);
  const cartLength = cartItem.length;

  return (
    <>
      <nav className="relative w-full bg-white">
        <div>
          <CartModal isCartOpen={isCartOpen} closeCart={closeCart} />
        </div>
        <div className="">
          {/* DineCraft logo */}
          <div className="flex items-center px-4 py-2 h-14 md:justify-center lg:justify-center lg:h-16">
            <div className="relative z-10 w-16 aspect-square  md:w-20 lg:bg-white lg:rounded-full lg:mb-[-3.5rem] lg:w-24 lg:border-b-2">
              <BrandLogo />
            </div>
          </div>
          {/* cart */}
          <div className=""></div>
          <span className="text-red-700 font-bold fixed lg:absolute flex top-[49.5%] pr-[0.9rem] right-0 z-[500] lg:top-0 lg:pt-2">
            {cartLength}
          </span>
          <div
            onClick={openCart}
            className="lg:absolute cursor-pointer z-50 top-1/2 right-4 fixed lg:top-3 lg:right-4 bg-white rounded-full w-9 h-9 p-1 shadow-md shadow-black lg:rounded-none lg:shadow-none lg:bg-transparent"
          >
            <Image
              src="/assets/cart-red.png"
              alt="cart"
              width={10}
              height={10}
              priority
              sizes="(max-width: 768px) 100vw, 100vw"
              className="h-6 ml-1 mt-[2px] w-5 lg:h-8 lg:w-7 hover:rounded-lg lg:hover:rounded-md hover:bg-gray-50"
            />
          </div>
        </div>
      </nav>
    </>
  );
}
