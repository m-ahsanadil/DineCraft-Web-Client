// Client-side checks that mirror the API's rules, so most mistakes are
// shown next to the field before submitting. The API validates again.
const DISALLOWED_CHARACTERS = /\p{C}/u;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/;
const PHONE_PATTERN = /^\+?[0-9][0-9 -]*[0-9]$/;
const POSTAL_CODE_PATTERN = /^[A-Za-z0-9][A-Za-z0-9 -]{1,8}[A-Za-z0-9]$/;

const text = (value, label, max) => {
  const trimmed = String(value ?? "").trim();
  if (trimmed === "") return `${label} is required`;
  if (DISALLOWED_CHARACTERS.test(trimmed)) return `${label} contains invalid characters`;
  if ([...trimmed].length > max) return `${label} must be at most ${max} characters`;
  return null;
};

export const PAYMENT_METHODS = ["cash", "card"];
export const TITLES = ["mr", "ms", "mrs"];

// Returns { field: message } for every invalid field (empty when valid).
export const validateCheckout = (customer, paymentMethod) => {
  const errors = {};
  const set = (field, message) => {
    if (message) errors[field] = message;
  };

  set("name", text(customer.name, "Full name", 100));

  const email = text(customer.emailAddress, "Email address", 254);
  set("emailAddress", email ?? (EMAIL_PATTERN.test(customer.emailAddress.trim()) ? null : "Enter a valid email address"));

  const phone = text(customer.phoneNo, "Mobile number", 20);
  if (phone) set("phoneNo", phone);
  else {
    const value = customer.phoneNo.trim();
    const digits = value.replace(/[^0-9]/g, "").length;
    if (!PHONE_PATTERN.test(value)) set("phoneNo", "Use digits, spaces, '-' and an optional leading '+'");
    else if (digits < 7 || digits > 15) set("phoneNo", "Mobile number must have 7 to 15 digits");
  }

  set("deliveryAddress", text(customer.deliveryAddress, "Delivery address", 300));
  set("city", text(customer.city, "City", 100));

  const postal = text(customer.postalCode, "Postal code", 10);
  set("postalCode", postal ?? (POSTAL_CODE_PATTERN.test(customer.postalCode.trim()) ? null : "Postal code must be 3-10 letters or digits"));

  if (!PAYMENT_METHODS.includes(paymentMethod)) set("paymentMethod", "Choose a payment method");
  return errors;
};
