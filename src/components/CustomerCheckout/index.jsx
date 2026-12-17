"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useDispatch, useSelector } from "react-redux";
import { createOrdersData } from "@/src/routes/apiRequests";
import { SafeImage, useToast } from "../Customization";
import {
  clearCart,
  deleteCartItem,
  selectCartItems,
  selectTotalAmountItems,
} from "@/src/redux/slices/cartSlice";
import { validateCheckout } from "@/src/lib/checkoutValidation";
import { newIdempotencyKey, unavailableLines } from "@/src/lib/orderAttempt";
import { formatRs, lineTotal } from "@/src/lib/format";
import PaymentMethodPicker from "./PaymentMethodPicker";

// Shown before ordering only; the API computes and returns the real total.
const configuredFee = Number(process.env.NEXT_PUBLIC_DELIVERY_FEE);
const DELIVERY_FEE_ESTIMATE =
  Number.isFinite(configuredFee) && configuredFee >= 0 ? configuredFee : 150;

const EMPTY_CUSTOMER = {
  name: "",
  emailAddress: "",
  phoneNo: "",
  deliveryAddress: "",
  city: "",
  postalCode: "",
};

const FIELDS = [
  { id: "name", label: "Full name", type: "text", autoComplete: "name", placeholder: "Enter your full name" },
  { id: "emailAddress", label: "Email address", type: "email", autoComplete: "email", placeholder: "name@example.com" },
  { id: "phoneNo", label: "Mobile number", type: "tel", autoComplete: "tel", placeholder: "03xx-xxxxxxx", inputMode: "tel" },
  { id: "deliveryAddress", label: "Delivery address", type: "text", autoComplete: "street-address", placeholder: "House, street and area", wide: true },
  { id: "city", label: "City", type: "text", autoComplete: "address-level2", placeholder: "City" },
  { id: "postalCode", label: "Postal code", type: "text", autoComplete: "postal-code", placeholder: "75330" },
];

// The API's message is safe to show (validation text, never internals).
const apiErrorMessage = (error) => {
  if (!error?.response) {
    return "Could not reach the restaurant. Check your connection and try again.";
  }
  const data = error.response.data;
  const details =
    Array.isArray(data?.errors) && data.errors.length > 0 ? `: ${data.errors.join("; ")}` : "";
  return typeof data?.message === "string"
    ? `${data.message}${details}`
    : "Your order could not be placed. Please try again.";
};

export default function CustomerCheckout() {
  const dispatch = useDispatch();
  const cartItems = useSelector(selectCartItems);
  const subTotal = useSelector(selectTotalAmountItems);
  const formRef = useRef(null);

  const [customer, setCustomer] = useState(EMPTY_CUSTOMER);
  const [title, setTitle] = useState("mr");
  const [paymentMethod, setPaymentMethod] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [placedOrder, setPlacedOrder] = useState(null);
  const toast = useToast();
  const [unavailable, setUnavailable] = useState([]);
  // Set synchronously, so a second submit in the same tick (double Enter or
  // click) is ignored before React re-renders with `submitting`.
  const inFlight = useRef(false);
  // One Idempotency-Key per checkout attempt: kept for retries of the same
  // cart, replaced after a successful order or any cart change.
  const attemptKey = useRef(null);

  useEffect(() => {
    attemptKey.current = null;
  }, [cartItems]);

  const clearFieldError = (field) =>
    setFieldErrors((errors) => {
      if (!errors[field]) return errors;
      const { [field]: _removed, ...rest } = errors;
      return rest;
    });

  const updateField = (field) => (event) => {
    const { value } = event.target;
    setCustomer((current) => ({ ...current, [field]: value }));
    clearFieldError(field);
  };

  const handlePaymentChange = (method) => {
    setPaymentMethod(method);
    clearFieldError("paymentMethod");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (inFlight.current) return;
    setSubmitError("");
    setUnavailable([]);

    if (cartItems.length === 0) {
      setSubmitError("Your cart is empty. Add items before placing an order.");
      return;
    }
    const errors = validateCheckout(customer, paymentMethod);
    setFieldErrors(errors);
    const firstInvalid = Object.keys(errors)[0];
    if (firstInvalid) {
      const selector =
        firstInvalid === "paymentMethod" ? 'input[name="paymentMethod"]' : `#${firstInvalid}`;
      formRef.current?.querySelector(selector)?.focus();
      return;
    }

    inFlight.current = true;
    setSubmitting(true);
    attemptKey.current ??= newIdempotencyKey();
    const submittedLines = cartItems;
    try {
      const trimmed = Object.fromEntries(
        Object.entries(customer).map(([key, value]) => [key, value.trim()])
      );
      const response = await createOrdersData(
        {
          customer: trimmed,
          items: submittedLines.map((item) => ({ itemId: item._id, quantity: item.quantity })),
          paymentMethod,
          title,
        },
        { idempotencyKey: attemptKey.current }
      );
      attemptKey.current = null;
      setPlacedOrder(response.data);
      dispatch(clearCart());
      setCustomer(EMPTY_CUSTOMER);
    } catch (error) {
      const gone = unavailableLines(error, submittedLines);
      if (gone.length > 0) {
        setUnavailable(gone);
        setSubmitError(
          `${gone.map((line) => line.name).join(", ")} ${gone.length === 1 ? "is" : "are"} no longer on the menu. Remove ${gone.length === 1 ? "it" : "them"} to place your order.`
        );
      } else if (error?.response?.status === 409) {
        // The key of this attempt was already used for an order with other
        // details (e.g. a lost response, then the address was edited). A new
        // key lets a deliberate second press place this order.
        attemptKey.current = null;
        setSubmitError(
          "An order from this checkout may already have been placed with different details. Check with the restaurant before ordering again; press Place order again only if you want a second order."
        );
      } else {
        setSubmitError(apiErrorMessage(error));
      }
    } finally {
      inFlight.current = false;
      setSubmitting(false);
    }
  };

  const handleRemoveUnavailable = (line) => {
    dispatch(deleteCartItem(line._id));
    const rest = unavailable.filter((other) => other._id !== line._id);
    setUnavailable(rest);
    if (rest.length === 0) setSubmitError("");
  };

  const handleClearOrder = () => {
    if (!window.confirm("Remove all items from your order?")) return;
    dispatch(clearCart());
    toast("Order cleared");
  };

  const errorList = Object.entries(fieldErrors);
  const estimatedTotal = cartItems.length > 0 ? subTotal + DELIVERY_FEE_ESTIMATE : 0;

  if (placedOrder) {
    return (
      <div className="mx-auto max-w-page px-4 py-10 md:px-6 md:py-16">
        <OrderConfirmation order={placedOrder} />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-page px-4 pb-20 pt-6 md:px-6 md:pt-10">
      <Link
        href="/"
        className="inline-flex min-h-[44px] items-center gap-1 rounded-full font-semibold text-ink-700 transition-colors duration-micro ease-warm-out hover:text-tomato-700"
      >
        <span aria-hidden="true">&larr;</span> Back to the menu
      </Link>
      <h1 className="mt-2 font-display text-4xl font-semibold text-ink-900 md:text-5xl">Checkout</h1>
      <p className="mt-2 text-ink-700">Delivery order. You pay with cash or card when it arrives.</p>

      {errorList.length > 0 && (
        <div role="alert" className="motion-fade mt-6 rounded-2xl border border-danger-600 bg-danger-50 p-4 text-danger-900">
          <p className="font-semibold">
            Please check {errorList.length === 1 ? "this field" : `these ${errorList.length} fields`}:
          </p>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            {errorList.map(([field, message]) => (
              <li key={field}>
                <a
                  href={`#${field === "paymentMethod" ? "payment-heading" : field}`}
                  className="underline underline-offset-2"
                >
                  {message}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-start lg:gap-10">
        <form
          id="checkout-form"
          ref={formRef}
          onSubmit={handleSubmit}
          noValidate
          aria-busy={submitting}
          className="space-y-6"
        >
          <section aria-labelledby="details-heading" className="rounded-2xl bg-white p-5 shadow-card md:p-7">
            <h2 id="details-heading" className="font-display text-2xl font-semibold">
              Delivery details
            </h2>
            <p className="mt-1 text-sm text-ink-700">All fields are required.</p>
            <div className="mt-5 grid grid-cols-[6.5rem_minmax(0,1fr)] gap-4">
              <div>
                <label className="mb-1.5 block text-sm font-semibold" htmlFor="title">
                  Title
                </label>
                <select
                  id="title"
                  name="title"
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  className="field"
                >
                  <option value="mr">Mr.</option>
                  <option value="ms">Ms.</option>
                  <option value="mrs">Mrs.</option>
                </select>
              </div>
              <Field
                field={FIELDS[0]}
                value={customer[FIELDS[0].id]}
                error={fieldErrors[FIELDS[0].id]}
                onChange={updateField(FIELDS[0].id)}
              />
            </div>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {FIELDS.slice(1).map((field) => (
                <Field
                  key={field.id}
                  field={field}
                  value={customer[field.id]}
                  error={fieldErrors[field.id]}
                  onChange={updateField(field.id)}
                />
              ))}
            </div>
          </section>

          <section aria-labelledby="payment-heading" className="rounded-2xl bg-white p-5 shadow-card md:p-7">
            <h2 id="payment-heading" tabIndex={-1} className="font-display text-2xl font-semibold outline-none">
              Payment
            </h2>
            <p className="mt-1 text-sm text-ink-700">
              You pay the rider when your food arrives. We never ask for card details online.
            </p>
            <div className="mt-4">
              <PaymentMethodPicker
                value={paymentMethod}
                onChange={handlePaymentChange}
                error={fieldErrors.paymentMethod}
              />
            </div>
          </section>
        </form>

        <section
          aria-labelledby="order-heading"
          className="rounded-2xl bg-white p-5 shadow-card md:p-7 lg:sticky lg:top-24"
        >
          <div className="flex items-baseline justify-between gap-3">
            <h2 id="order-heading" className="font-display text-2xl font-semibold">
              Your order
            </h2>
            {cartItems.length > 0 && (
              <button
                type="button"
                className="min-h-[44px] rounded-full px-3 text-sm font-semibold text-tomato-700 underline underline-offset-2 transition-colors duration-micro ease-warm-out hover:bg-tomato-50"
                onClick={handleClearOrder}
              >
                Clear order
              </button>
            )}
          </div>

          {cartItems.length > 0 ? (
            <ul className="mt-3 max-h-80 divide-y divide-line overflow-y-auto">
              {cartItems.map((item) => (
                <li className="flex items-center gap-3 py-3" key={item._id}>
                  <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-cream-100">
                    <SafeImage src={item.imageUrl} alt="" fill sizes="48px" className="object-cover" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold leading-snug">{item.name}</p>
                    <p className="text-sm text-ink-700">
                      {item.quantity} x {formatRs(item.price)}
                    </p>
                  </div>
                  <p className="font-semibold">{formatRs(lineTotal(item.price, item.quantity))}</p>
                </li>
              ))}
            </ul>
          ) : (
            <div className="mt-4 rounded-xl bg-cream-100 px-4 py-8 text-center">
              <p className="font-semibold">Your cart is empty</p>
              <Link href="/#menu" className="btn btn-secondary mt-3">
                Add items from the menu
              </Link>
            </div>
          )}

          <dl className="mt-4 space-y-2 border-t border-line pt-4">
            <div className="flex justify-between">
              <dt className="text-ink-700">Subtotal</dt>
              <dd className="font-semibold">{formatRs(subTotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-ink-700">Delivery fee</dt>
              <dd className="font-semibold">{formatRs(cartItems.length > 0 ? DELIVERY_FEE_ESTIMATE : 0)}</dd>
            </div>
            <div className="flex justify-between border-t border-line pt-3 text-lg">
              <dt className="font-semibold">Estimated total</dt>
              <dd className="font-bold">{formatRs(estimatedTotal)}</dd>
            </div>
          </dl>

          {submitError && (
            <div role="alert" className="motion-fade mt-4 rounded-xl border border-danger-600 bg-danger-50 px-4 py-3 text-danger-900">
              <p>{submitError}</p>
              {unavailable.map((line) => (
                <button
                  key={line._id}
                  type="button"
                  className="btn btn-secondary mt-3 w-full text-sm"
                  onClick={() => handleRemoveUnavailable(line)}
                >
                  Remove {line.name} from my order
                </button>
              ))}
            </div>
          )}

          <button
            type="submit"
            form="checkout-form"
            disabled={submitting || cartItems.length === 0}
            className="btn btn-primary mt-5 w-full text-lg"
          >
            {submitting && <Spinner />}
            {submitting ? "Placing your order..." : "Place order"}
          </button>
          <p className="mt-3 flex items-start gap-2 text-sm text-ink-700">
            <ShieldIcon />
            The restaurant confirms prices and the final total when you place the order.
          </p>
        </section>
      </div>
    </div>
  );
}

function Field({ field, value, error, onChange }) {
  const errorId = `${field.id}-error`;
  return (
    <div className={field.wide ? "min-w-0 sm:col-span-2" : "min-w-0"}>
      <label className="mb-1.5 block text-sm font-semibold" htmlFor={field.id}>
        {field.label}
      </label>
      <input
        id={field.id}
        name={field.id}
        type={field.type}
        autoComplete={field.autoComplete}
        inputMode={field.inputMode}
        placeholder={field.placeholder}
        value={value}
        onChange={onChange}
        required
        aria-invalid={error ? "true" : "false"}
        aria-describedby={error ? errorId : undefined}
        className="field"
      />
      {error && (
        <p id={errorId} className="mt-1.5 flex items-center gap-1.5 text-sm font-medium text-danger-600">
          <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
            <circle cx="12" cy="12" r="9" />
            <path d="M12 7.5v5.5M12 16.5h.01" />
          </svg>
          {error}
        </p>
      )}
    </div>
  );
}

function Spinner() {
  return (
    <svg aria-hidden="true" className="h-5 w-5 animate-spin" viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.35" strokeWidth="3" />
      <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

function ShieldIcon() {
  return (
    <svg aria-hidden="true" className="mt-0.5 shrink-0 text-basil-600" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6z" />
      <path d="M9 12l2 2 4-4" />
    </svg>
  );
}

// Shows the order exactly as the API stored it (server-side prices). The
// view starts at the top and focus moves to the heading, so keyboard and
// screen-reader users land on the result; the check mark draws once
// (instant with reduced motion).
function OrderConfirmation({ order }) {
  const headingRef = useRef(null);
  useEffect(() => {
    window.scrollTo(0, 0);
    headingRef.current?.focus({ preventScroll: true });
  }, []);

  return (
    <section
      aria-labelledby="confirmation-heading"
      className="motion-rise mx-auto max-w-xl rounded-2xl bg-white p-6 text-center shadow-card md:p-10"
    >
      <svg aria-hidden="true" width="72" height="72" viewBox="0 0 72 72" className="mx-auto">
        <circle cx="36" cy="36" r="36" fill="#E6F2E4" />
        <path
          d="M23 37l9 9 17-19"
          fill="none"
          stroke="#2F6B3A"
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray="44"
          strokeDashoffset="44"
          style={{ animation: "dc-draw var(--motion-page) var(--ease-out) 120ms forwards" }}
        />
      </svg>
      <h1
        id="confirmation-heading"
        ref={headingRef}
        tabIndex={-1}
        className="mt-4 font-display text-3xl font-semibold text-ink-900 outline-none"
      >
        Thank you! Your order has been placed.
      </h1>
      <p className="mt-3 text-ink-700">
        Order number{" "}
        <span className="font-mono font-bold text-ink-900" data-testid="order-id">
          {order.id}
        </span>
      </p>
      <p className="mt-2">
        <span className="inline-flex rounded-full bg-saffron-100 px-3 py-1 text-sm font-semibold text-saffron-800">
          Status: {order.status}
        </span>
      </p>
      <ul className="mt-6 divide-y divide-line border-y border-line text-left">
        {(order.items ?? []).map((line) => (
          <li key={line.itemId} className="flex justify-between gap-3 py-2">
            <span>
              {line.quantity} x {line.name}
            </span>
            <span className="font-semibold">{formatRs(line.lineTotal)}</span>
          </li>
        ))}
      </ul>
      <dl className="mt-3 space-y-1 text-left">
        <div className="flex justify-between">
          <dt className="text-ink-700">Subtotal</dt>
          <dd>{formatRs(order.subtotal)}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-ink-700">Delivery fee</dt>
          <dd>{formatRs(order.deliveryFee)}</dd>
        </div>
        <div className="flex justify-between text-lg font-bold">
          <dt>Total</dt>
          <dd data-testid="order-total">{formatRs(order.totalPrice)}</dd>
        </div>
      </dl>
      <p className="mt-5 text-ink-700">Your order will be delivered within 45 to 60 minutes.</p>
      <Link href="/" className="btn btn-primary mt-6">
        Back to the menu
      </Link>
    </section>
  );
}
