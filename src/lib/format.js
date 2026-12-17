// Display helpers. Prices shown before ordering are estimates; the API
// computes the real prices and total.
export const formatRs = (amount) =>
  typeof amount === "number" && Number.isFinite(amount)
    ? `Rs. ${amount.toLocaleString("en-PK")}`
    : "-";

// Line total in paisa, so 3 x 999.99 shows 2,999.97 and not 2,999.9700000004.
export const lineTotal = (price, quantity) => (Math.round(price * 100) * quantity) / 100;
