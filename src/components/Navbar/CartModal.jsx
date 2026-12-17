"use client";
import { useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import { CloseButton, SafeImage } from "../Customization";
import useDialog from "../Customization/useDialog";
import {
  selectCartItems,
  increaseQuantity,
  decreaseQuantity,
  deleteCartItem,
  selectTotalAmountItems,
  MAX_QUANTITY,
} from "@/src/redux/slices/cartSlice";
import { formatRs, lineTotal } from "@/src/lib/format";

// Cart drawer: slides in from the right edge (the cart button's side) and
// back out. It stays mounted so the exit can animate, but while closed it is
// invisible and inert, so nothing inside can be focused or clicked.
export default function CartModal({ isCartOpen, closeCart }) {
  const dispatch = useDispatch();
  const cartItems = useSelector(selectCartItems);
  const subtotal = useSelector(selectTotalAmountItems);
  const pathname = usePathname();
  const panelRef = useRef(null);
  const closeRef = useRef(null);

  useDialog({ open: isCartOpen, onClose: closeCart, panelRef, initialFocusRef: closeRef });

  // The confirm dialog lives here, not in the reducer; cancelling changes
  // nothing.
  const handleDelete = (item) => {
    if (window.confirm(`Remove ${item.name} from your cart?`)) {
      dispatch(deleteCartItem(item._id));
    }
  };

  const itemCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div
      className={`fixed inset-0 z-[1055] ${isCartOpen ? "visible" : "invisible"}`}
      style={{ transition: `visibility 0s linear ${isCartOpen ? "0s" : "var(--motion-exit)"}` }}
      {...(isCartOpen ? {} : { inert: "" })}
    >
      <div
        aria-hidden="true"
        onClick={closeCart}
        className={`absolute inset-0 bg-ink-900/50 transition-opacity ${
          isCartOpen ? "opacity-100 duration-element ease-warm-out" : "opacity-0 duration-exit ease-warm-in"
        }`}
      />
      <section
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-heading"
        tabIndex={-1}
        className={`absolute inset-y-0 right-0 flex w-full max-w-md flex-col bg-cream-50 shadow-lift transition-transform sm:rounded-l-2xl ${
          isCartOpen ? "translate-x-0 duration-element ease-warm-out" : "translate-x-full duration-exit ease-warm-in"
        }`}
      >
        <header className="flex items-center justify-between gap-3 border-b border-line px-5 py-3">
          <h2 id="cart-heading" className="font-display text-2xl font-semibold">
            Your cart
            {itemCount > 0 && (
              <span className="ml-2 align-middle font-sans text-sm font-medium text-ink-700">
                {itemCount} {itemCount === 1 ? "item" : "items"}
              </span>
            )}
          </h2>
          <CloseButton ref={closeRef} label="Close cart" onClick={closeCart} />
        </header>

        {cartItems.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 px-8 text-center">
            <EmptyBagIcon />
            <p className="font-display text-xl font-semibold">Your cart is empty</p>
            <p className="text-ink-700">Pick something warm from the menu to get started.</p>
            <button type="button" className="btn btn-primary mt-2" onClick={closeCart}>
              Browse the menu
            </button>
          </div>
        ) : (
          <>
            <ul className="flex-1 divide-y divide-line overflow-y-auto px-5" aria-label="Items in your cart">
              {cartItems.map((item) => (
                <li key={item._id} className="flex gap-3 py-4">
                  <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl">
                    <SafeImage src={item.imageUrl} alt="" fill sizes="64px" className="object-cover" />
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col gap-2">
                    <div className="flex items-start justify-between gap-3">
                      <p className="font-semibold leading-snug">{item.name}</p>
                      <p className="shrink-0 font-semibold">{formatRs(lineTotal(item.price, item.quantity))}</p>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-sm text-ink-700">{formatRs(item.price)} each</p>
                      <div className="flex items-center gap-1 rounded-full border border-ink-500 bg-white p-0.5">
                        {item.quantity === 1 ? (
                          <StepButton label={`Remove ${item.name}`} onClick={() => handleDelete(item)}>
                            <TrashIcon />
                          </StepButton>
                        ) : (
                          <StepButton
                            label={`One less ${item.name}`}
                            onClick={() => dispatch(decreaseQuantity(item._id))}
                          >
                            <MinusIcon />
                          </StepButton>
                        )}
                        <span className="min-w-[1.75rem] text-center font-semibold tabular-nums" aria-live="polite">
                          <span className="sr-only">Quantity </span>
                          {item.quantity}
                        </span>
                        <StepButton
                          label={`One more ${item.name}`}
                          onClick={() => dispatch(increaseQuantity(item._id))}
                          disabled={item.quantity >= MAX_QUANTITY}
                        >
                          <PlusIcon />
                        </StepButton>
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            <footer className="border-t border-line bg-white px-5 pb-5 pt-4">
              <dl className="flex items-baseline justify-between">
                <dt className="font-semibold">Subtotal</dt>
                <dd className="text-xl font-bold">{formatRs(subtotal)}</dd>
              </dl>
              <p className="mt-1 text-sm text-ink-700">The delivery fee is added at checkout.</p>
              <Link
                href="/customercheckout"
                onClick={pathname === "/customercheckout" ? closeCart : undefined}
                className="btn btn-primary mt-4 w-full text-lg"
              >
                Go to checkout
              </Link>
            </footer>
          </>
        )}
      </section>
    </div>
  );
}

function StepButton({ label, onClick, disabled, children }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      disabled={disabled}
      className="inline-flex h-10 w-10 items-center justify-center rounded-full text-ink-900 transition-colors duration-micro ease-warm-out hover:bg-tomato-50 hover:text-tomato-700 disabled:cursor-not-allowed disabled:opacity-40"
    >
      {children}
    </button>
  );
}

const iconProps = {
  "aria-hidden": true,
  width: 16,
  height: 16,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2.2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
};

function TrashIcon() {
  return (
    <svg {...iconProps}>
      <path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" />
    </svg>
  );
}

function MinusIcon() {
  return (
    <svg {...iconProps}>
      <path d="M5 12h14" />
    </svg>
  );
}

function PlusIcon() {
  return (
    <svg {...iconProps}>
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}

function EmptyBagIcon() {
  return (
    <svg aria-hidden="true" width="72" height="72" viewBox="0 0 72 72" fill="none">
      <circle cx="36" cy="36" r="36" fill="#FBEEDC" />
      <path d="M22 28h28l-2.5 24a3 3 0 0 1-3 2.7H27.5a3 3 0 0 1-3-2.7z" fill="#FFF8EF" stroke="#B8321C" strokeWidth="2.2" strokeLinejoin="round" />
      <path d="M29 28v-3a7 7 0 0 1 14 0v3" stroke="#B8321C" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}
