"use client";
import { useCallback, useState } from "react";
import Link from "next/link";
import { useSelector } from "react-redux";
import { CartModal } from "..";
import { BrandLogo } from "../Customization";
import { selectCartItems } from "@/src/redux/slices/cartSlice";

// Sticky site header: brand (home link), menu link and the cart button.
export default function Navbar() {
  const [isCartOpen, setIsCartOpen] = useState(false);
  const cartItems = useSelector(selectCartItems);
  const count = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const closeCart = useCallback(() => setIsCartOpen(false), []);

  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <header className="sticky top-0 z-40 border-b border-line bg-cream-50">
        <div className="mx-auto flex h-16 max-w-page items-center justify-between gap-4 px-4 md:h-[4.5rem] md:px-6">
          <Link href="/" aria-label="DineCraft home" className="rounded-md">
            <BrandLogo />
          </Link>
          <nav aria-label="Main" className="flex items-center gap-1 sm:gap-3">
            <Link
              href="/#menu"
              className="hidden min-h-[44px] items-center rounded-full px-4 font-semibold text-ink-700 transition-colors duration-micro ease-warm-out hover:bg-cream-100 hover:text-ink-900 sm:inline-flex"
            >
              Menu
            </Link>
            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              aria-haspopup="dialog"
              aria-expanded={isCartOpen}
              className="btn btn-secondary relative pl-4 pr-3"
            >
              <CartIcon />
              {/* Name read out: "Cart, 3 items" (visible text plus hidden words). */}
              <span>Cart</span>
              <span className="sr-only">,</span>
              <span
                key={count}
                className={`motion-bump inline-flex h-6 min-w-[1.5rem] items-center justify-center rounded-full px-1.5 text-xs font-bold ${
                  count > 0 ? "bg-tomato-600 text-white" : "bg-cream-100 text-ink-700"
                }`}
              >
                {count}
              </span>
              <span className="sr-only">{count === 1 ? "item" : "items"}</span>
            </button>
          </nav>
        </div>
      </header>
      <CartModal isCartOpen={isCartOpen} closeCart={closeCart} />
    </>
  );
}

function CartIcon() {
  return (
    <svg
      aria-hidden="true"
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M3 4h2.2l2.1 10.2a1.5 1.5 0 0 0 1.5 1.2h8.4a1.5 1.5 0 0 0 1.5-1.1L20.5 8H6.2" />
      <circle cx="9.5" cy="19.5" r="1.3" />
      <circle cx="17" cy="19.5" r="1.3" />
    </svg>
  );
}
