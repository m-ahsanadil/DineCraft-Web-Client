"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useDispatch, useSelector } from "react-redux";
import { createOrdersData } from "@/src/routes/apiRequests";
import Loader from "../Customization/Loader";
import { BrandLogo, ResponseMessage, SafeImage } from "../Customization";
import {
  clearCart,
  deleteCartItem,
  selectCartItems,
  selectTotalAmountItems,
} from "@/src/redux/slices/cartSlice";
import { validateCheckout } from "@/src/lib/checkoutValidation";
import { newIdempotencyKey, unavailableLines } from "@/src/lib/orderAttempt";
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
  { id: "phoneNo", label: "Mobile number", type: "tel", autoComplete: "tel", placeholder: "03xx-xxxxxxx" },
  { id: "deliveryAddress", label: "Delivery address", type: "text", autoComplete: "street-address", placeholder: "House, street and area" },
  { id: "city", label: "City", type: "text", autoComplete: "address-level2", placeholder: "City" },
  { id: "postalCode", label: "Postal code", type: "text", autoComplete: "postal-code", placeholder: "75330" },
];

const formatRs = (amount) =>
  typeof amount === "number" ? `Rs. ${amount.toLocaleString("en-PK")}` : "-";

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
  const [toast, setToast] = useState(null);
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
    setToast("Order cleared");
    setTimeout(() => setToast(null), 2500);
  };

  return (
    <>
      <nav className="relative w-full bg-[#fbfbff]">
        <div className="flex items-center px-4 py-2 h-14 md:justify-center lg:justify-center lg:h-16">
          <Link
            href="/"
            aria-label="DineCraft home"
            className="relative z-10 w-16 aspect-square md:w-20 lg:bg-[#fbfbff] lg:rounded-full lg:mb-[-3.5rem] lg:w-24 lg:border-b-2"
          >
            <BrandLogo />
          </Link>
        </div>
      </nav>

      <main className="container mx-auto px-4 py-8 pt-3 md:pt-7 lg:pt-20">
        {placedOrder ? (
          <OrderConfirmation order={placedOrder} />
        ) : (
          <div className="flex flex-col md:flex-row justify-between gap-3">
            <section
              aria-labelledby="details-heading"
              className="w-full md:w-1/2 lg:w-full bg-gray-100 rounded-lg p-4 md:mr-4"
            >
              <h1 id="details-heading" className="font-bold">
                Delivery order
              </h1>
              <p>Just a last step, please enter your details.</p>

              <form
                id="checkout-form"
                ref={formRef}
                onSubmit={handleSubmit}
                noValidate
                className="flex flex-col w-full"
              >
                <div className="mt-4 w-1/3 lg:w-1/5">
                  <label className="text-sm font-medium mb-1 block" htmlFor="title">
                    Title
                  </label>
                  <select
                    id="title"
                    name="title"
                    value={title}
                    onChange={(event) => setTitle(event.target.value)}
                    className="border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  >
                    <option value="mr">Mr.</option>
                    <option value="ms">Ms.</option>
                    <option value="mrs">Mrs.</option>
                  </select>
                </div>

                {FIELDS.map((field) => {
                  const error = fieldErrors[field.id];
                  return (
                    <div className="mt-4" key={field.id}>
                      <label className="text-sm font-medium mb-1 block" htmlFor={field.id}>
                        {field.label}
                      </label>
                      <input
                        id={field.id}
                        name={field.id}
                        type={field.type}
                        autoComplete={field.autoComplete}
                        placeholder={field.placeholder}
                        value={customer[field.id]}
                        onChange={updateField(field.id)}
                        required
                        aria-invalid={error ? "true" : "false"}
                        aria-describedby={error ? `${field.id}-error` : undefined}
                        className={`border rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 w-full ${
                          error ? "border-red-600" : "border-gray-300"
                        }`}
                      />
                      {error && (
                        <p id={`${field.id}-error`} className="mt-1 text-sm text-red-700">
                          {error}
                        </p>
                      )}
                    </div>
                  );
                })}

                <div className="mt-4">
                  <PaymentMethodPicker
                    value={paymentMethod}
                    onChange={handlePaymentChange}
                    error={fieldErrors.paymentMethod}
                  />
                </div>
              </form>
            </section>

            <section
              aria-labelledby="order-heading"
              className="md:w-1/2 lg:w-full bg-gray-100 rounded-lg p-4"
            >
              <div className="px-4 py-8 flex flex-col h-full justify-between">
                <div className="flex flex-col md:flex-row justify-between pb-3">
                  <h2 id="order-heading" className="text-xl font-bold mb-4 md:mb-0">
                    Your order
                  </h2>
                  {cartItems.length > 0 && (
                    <button type="button" className="text-red-600 underline" onClick={handleClearOrder}>
                      Clear order
                    </button>
                  )}
                </div>

                <div className="border-b border-gray-200 mb-4 pb-4 overflow-y-auto" style={{ maxHeight: "300px" }}>
                  {cartItems.length > 0 ? (
                    <ul>
                      {cartItems.map((item) => (
                        <li className="flex items-center gap-3 border-b border-gray-200 py-3 pr-4" key={item._id}>
                          <SafeImage
                            src={item.imageUrl}
                            width={100}
                            height={100}
                            alt={item.name}
                            className="w-12 h-12 rounded-lg"
                          />
                          <div className="flex-1">
                            <p className="font-bold">{item.name}</p>
                            <p className="text-sm text-gray-600">
                              {item.quantity} x {formatRs(item.price)}
                            </p>
                          </div>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-gray-600 text-center font-bold py-24">Your cart is empty</p>
                  )}
                </div>

                <dl>
                  <div className="flex justify-between mb-2">
                    <dt>Subtotal</dt>
                    <dd className="font-bold">{formatRs(subTotal)}</dd>
                  </div>
                  <div className="flex justify-between mb-2">
                    <dt>Delivery fee</dt>
                    <dd className="font-bold">
                      {formatRs(cartItems.length > 0 ? DELIVERY_FEE_ESTIMATE : 0)}
                    </dd>
                  </div>
                  <div className="flex justify-between border-b border-gray-200 pb-4 mb-4">
                    <dt>Estimated total</dt>
                    <dd className="font-bold">
                      {formatRs(cartItems.length > 0 ? subTotal + DELIVERY_FEE_ESTIMATE : 0)}
                    </dd>
                  </div>
                </dl>

                {submitError && (
                  <div role="alert" className="mb-4 rounded-md bg-red-100 px-3 py-2 text-red-800">
                    <p>{submitError}</p>
                    {unavailable.map((line) => (
                      <button
                        key={line._id}
                        type="button"
                        className="mt-2 block font-bold underline"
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
                  className="bg-red-700 hover:bg-red-800 text-white font-bold py-2 px-4 rounded-md w-full disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitting ? "Placing order..." : "Place order"}
                </button>
                <Link href="/" className="text-center mt-4 text-gray-600 hover:text-red-600">
                  {cartItems.length > 0 ? "Continue to add more items" : "Add items from the menu"}
                </Link>
              </div>
            </section>
          </div>
        )}
        {submitting && <Loader />}
        {toast && <ResponseMessage message={toast} />}
      </main>
    </>
  );
}

// Shows the order exactly as the API stored it (server-side prices).
function OrderConfirmation({ order }) {
  return (
    <section
      aria-labelledby="confirmation-heading"
      className="mx-auto max-w-xl rounded-lg bg-gray-100 p-6"
    >
      <h1 id="confirmation-heading" className="text-2xl font-bold text-green-800">
        Thank you! Your order has been placed.
      </h1>
      <p className="mt-2">
        Order number: <span className="font-mono font-bold" data-testid="order-id">{order.id}</span>
      </p>
      <p>Status: {order.status}</p>
      <ul className="mt-4 border-y border-gray-200 py-2">
        {(order.items ?? []).map((line) => (
          <li key={line.itemId} className="flex justify-between py-1">
            <span>
              {line.quantity} x {line.name}
            </span>
            <span>{formatRs(line.lineTotal)}</span>
          </li>
        ))}
      </ul>
      <dl className="mt-2">
        <div className="flex justify-between">
          <dt>Subtotal</dt>
          <dd>{formatRs(order.subtotal)}</dd>
        </div>
        <div className="flex justify-between">
          <dt>Delivery fee</dt>
          <dd>{formatRs(order.deliveryFee)}</dd>
        </div>
        <div className="flex justify-between font-bold">
          <dt>Total</dt>
          <dd data-testid="order-total">{formatRs(order.totalPrice)}</dd>
        </div>
      </dl>
      <p className="mt-4 text-gray-600">Your order will be delivered within 45 to 60 minutes.</p>
      <Link href="/" className="mt-4 inline-block font-bold text-red-700 underline">
        Back to the menu
      </Link>
    </section>
  );
}
