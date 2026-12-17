// Helpers for placing an order safely.

// One key per checkout attempt, sent as the Idempotency-Key header: if the
// same attempt reaches the API twice (retry after a lost response, double
// submit), the API answers with the first order instead of creating a second.
// crypto.randomUUID needs a secure context (https or localhost); the
// getRandomValues fallback builds the same RFC 4122 version 4 format.
export const newIdempotencyKey = (cryptoImpl = globalThis.crypto) => {
  if (typeof cryptoImpl?.randomUUID === "function") return cryptoImpl.randomUUID();
  const bytes = cryptoImpl.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = [...bytes].map((b) => b.toString(16).padStart(2, "0")).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
};

const NOT_ON_MENU = /^items\[(\d+)\]\.itemId is not on the menu$/;

// The API answers 400 with errors like "items[2].itemId is not on the menu"
// when a dish was removed after it was added to the cart. Returns the
// submitted cart lines those errors point to (each once, in error order);
// anything else returns an empty list.
export const unavailableLines = (error, submittedLines) => {
  const response = error?.response;
  if (response?.status !== 400 || !Array.isArray(response.data?.errors)) return [];
  if (!Array.isArray(submittedLines)) return [];
  const found = [];
  for (const entry of response.data.errors) {
    const match = NOT_ON_MENU.exec(String(entry));
    if (!match) continue;
    const line = submittedLines[Number(match[1])];
    if (line && !found.includes(line)) found.push(line);
  }
  return found;
};
