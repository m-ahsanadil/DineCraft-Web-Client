"use client";
import { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { addToCart, selectCartItems, MAX_CART_LINES, MAX_QUANTITY } from "@/src/redux/slices/cartSlice";
import { useToast } from "../Customization/Toast";
import SafeImage from "../Customization/SafeImage";
import { formatRs } from "@/src/lib/format";

const ADDED_FEEDBACK_MS = 1200;

// Menu card: image, name, description, the real price and "Add to cart".
// Row layout on phones, column layout from 640px. `index` places the card
// in the entrance stagger (capped, so long menus do not wait).
export default function Item({ item, index = 0 }) {
  const dispatch = useDispatch();
  const toast = useToast();
  const cartItems = useSelector(selectCartItems);
  const inCart = cartItems.find((line) => line._id === item._id)?.quantity ?? 0;
  const [justAdded, setJustAdded] = useState(false);
  const timer = useRef(null);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const handleAdd = () => {
    if (inCart >= MAX_QUANTITY) {
      toast(`You can order at most ${MAX_QUANTITY} of ${item.name}`, "error");
      return;
    }
    if (inCart === 0 && cartItems.length >= MAX_CART_LINES) {
      toast(`Your cart can hold up to ${MAX_CART_LINES} different dishes`, "error");
      return;
    }
    dispatch(addToCart(item));
    toast(`${item.name} added to your cart`);
    setJustAdded(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setJustAdded(false), ADDED_FEEDBACK_MS);
  };

  return (
    <article
      className="motion-rise group flex h-full overflow-hidden rounded-2xl bg-white shadow-card transition-[box-shadow,transform] duration-micro ease-warm-out hover:-translate-y-0.5 hover:shadow-lift sm:flex-col"
      style={{ "--i": Math.min(index, 8) }}
    >
      <div className="relative w-28 shrink-0 bg-cream-100 sm:aspect-[4/3] sm:w-full">
        <SafeImage
          fill
          src={item.imageUrl}
          alt={item.name}
          sizes="(max-width: 640px) 112px, (max-width: 1024px) 50vw, 33vw"
          className="object-cover"
        />
        {inCart > 0 && (
          <span className="absolute left-2 top-2 rounded-full bg-basil-50 px-2 py-0.5 text-xs font-semibold text-basil-900 shadow-card">
            {inCart} in cart
          </span>
        )}
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-3 p-4">
        <div>
          <h3 className="font-display text-lg font-semibold leading-snug text-ink-900 md:text-xl">{item.name}</h3>
          {item.description && (
            <p className="mt-1 line-clamp-2 text-sm text-ink-700">{item.description}</p>
          )}
        </div>
        <div className="mt-auto flex flex-wrap items-center justify-between gap-2">
          <p className="text-lg font-bold text-ink-900">{formatRs(item.price)}</p>
          <button
            type="button"
            onClick={handleAdd}
            aria-label={`Add to cart: ${item.name}`}
            className="btn btn-primary px-4 py-2 text-sm"
          >
            {justAdded ? <CheckIcon /> : <PlusIcon />}
            Add to cart
          </button>
        </div>
      </div>
    </article>
  );
}

const iconProps = {
  "aria-hidden": true,
  width: 16,
  height: 16,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2.4,
  strokeLinecap: "round",
  strokeLinejoin: "round",
};

function PlusIcon() {
  return (
    <svg {...iconProps}>
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg {...iconProps} className="motion-bump">
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  );
}
