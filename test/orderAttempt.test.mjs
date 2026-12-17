import { test } from "node:test";
import assert from "node:assert/strict";
import { newIdempotencyKey, unavailableLines } from "../src/lib/orderAttempt.js";

const UUID_V4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const lines = [
  { _id: "a".repeat(24), name: "Margherita Demo" },
  { _id: "b".repeat(24), name: "Pepperoni Demo" },
  { _id: "c".repeat(24), name: "Brownie Demo" },
];
const apiError = (status, errors) => ({ response: { status, data: { message: "Some items are no longer available", errors } } });

test("newIdempotencyKey uses randomUUID when available", () => {
  assert.equal(newIdempotencyKey({ randomUUID: () => "fixed-key" }), "fixed-key");
});

test("newIdempotencyKey falls back to a v4 UUID from getRandomValues", () => {
  const fake = { getRandomValues: (array) => array.fill(0xff) };
  const key = newIdempotencyKey(fake);
  assert.match(key, UUID_V4);
  assert.equal(key, "ffffffff-ffff-4fff-bfff-ffffffffffff");
});

test("newIdempotencyKey gives different keys for different attempts", () => {
  assert.notEqual(newIdempotencyKey(), newIdempotencyKey());
  assert.match(newIdempotencyKey(), UUID_V4);
});

test("unavailableLines maps items[N] to the submitted cart line", () => {
  const error = apiError(400, ["items[1].itemId is not on the menu", "items[2].itemId is not on the menu"]);
  assert.deepEqual(unavailableLines(error, lines), [lines[1], lines[2]]);
});

test("unavailableLines lists each line once and ignores other errors", () => {
  const error = apiError(400, [
    "items[0].itemId is not on the menu",
    "items[0].itemId is not on the menu",
    "items[1].quantity must be at most 50",
    "customer.name is required",
  ]);
  assert.deepEqual(unavailableLines(error, lines), [lines[0]]);
});

test("unavailableLines ignores indexes outside the submitted cart", () => {
  assert.deepEqual(unavailableLines(apiError(400, ["items[7].itemId is not on the menu"]), lines), []);
});

test("unavailableLines returns nothing for other statuses or shapes", () => {
  assert.deepEqual(unavailableLines(apiError(409, ["items[0].itemId is not on the menu"]), lines), []);
  assert.deepEqual(unavailableLines({ response: { status: 400, data: {} } }, lines), []);
  assert.deepEqual(unavailableLines(new Error("Network Error"), lines), []);
  assert.deepEqual(unavailableLines(apiError(400, ["items[0].itemId is not on the menu"]), undefined), []);
});
