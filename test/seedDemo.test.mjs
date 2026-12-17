import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { parseConfig, seedDemo, validateMenu } from "../scripts/seed-demo.mjs";

const FAKE_TOKEN = "fake-admin-token-for-tests";
const API = "https://api.example.test/api/v1";
const webp = (size = 64) => {
  const bytes = Buffer.alloc(size);
  bytes.write("RIFF", 0, "ascii");
  bytes.write("WEBP", 8, "ascii");
  return bytes;
};
const menu = {
  categories: [
    {
      name: "Pizza",
      description: "Fake pizzas",
      image: "margherita.webp",
      items: [
        { name: "Margherita", description: "Fake", price: 900, image: "margherita.webp" },
        { name: "Pepperoni", description: "Fake", price: 1300, image: "pepperoni.webp" },
      ],
    },
    {
      name: "Desserts",
      description: "Fake desserts",
      image: "brownie.webp",
      items: [{ name: "Chocolate Brownie", description: "Fake", price: 450, image: "brownie.webp" }],
    },
  ],
};

// Minimal fake API: records every call and answers like the real one.
const fakeApi = ({ categories = [], items = [], failUpload = false } = {}) => {
  const calls = [];
  let next = 1;
  const reply = (status, data, message = "ok") => ({
    ok: status < 400,
    status,
    json: async () => ({ statusCode: status, data, message }),
  });
  const fetchImpl = async (url, options) => {
    const route = url.slice(API.length);
    const body = typeof options.body === "string" ? JSON.parse(options.body) : options.body;
    calls.push({ method: options.method, route, body, auth: options.headers.Authorization });
    if (options.method === "GET" && route === "/categories") return reply(200, categories);
    if (options.method === "GET" && route === "/item") return reply(200, items);
    if (route === "/upload/image") {
      if (failUpload) return reply(503, null, "Image upload is not configured");
      const file = body.get("image");
      return reply(201, { imageUrl: `https://res.cloudinary.com/fake/image/upload/v1/${file.name}` });
    }
    if (route === "/categories" || route === "/item") return reply(201, { _id: `id${next++}`, ...body });
    return reply(404, null, "Not found");
  };
  return { calls, fetchImpl };
};
const readImage = async (name) => webp();
const quiet = () => {};

test("parseConfig requires a safe API URL and a token only with --apply", () => {
  assert.throws(() => parseConfig({}, []), /DINECRAFT_API_BASE_URL is required/);
  assert.throws(() => parseConfig({ DINECRAFT_API_BASE_URL: "http://api.example.test" }, []), /https/);
  assert.throws(() => parseConfig({ DINECRAFT_API_BASE_URL: "https://u:p@api.example.test" }, []), /credentials/);
  assert.throws(() => parseConfig({ DINECRAFT_API_BASE_URL: API }, ["--apply"]), /DINECRAFT_ADMIN_TOKEN is required/);
  assert.throws(() => parseConfig({ DINECRAFT_API_BASE_URL: API }, ["--force"]), /Unknown argument/);
  assert.deepEqual(parseConfig({ DINECRAFT_API_BASE_URL: "http://localhost:4000/api/v1/" }, []), {
    apiBase: "http://localhost:4000/api/v1",
    token: "",
    apply: false,
  });
  assert.equal(parseConfig({ DINECRAFT_API_BASE_URL: API, DINECRAFT_ADMIN_TOKEN: FAKE_TOKEN }, ["--apply"]).apply, true);
});

test("the committed seed/menu.json is valid and every photo exists as WebP within 2 MB", async () => {
  const committed = JSON.parse(await readFile(new URL("../seed/menu.json", import.meta.url), "utf8"));
  assert.deepEqual(validateMenu(committed), []);
  const { fetchImpl } = fakeApi();
  const realImage = (name) => readFile(new URL(`../seed/images/${name}`, import.meta.url));
  const summary = await seedDemo({ apiBase: API, token: "", apply: false, menu: committed, readImage: realImage, fetchImpl, log: quiet });
  assert.equal(summary.createdItems, 0);
});

test("dry run only reads: no uploads and no creates", async () => {
  const { calls, fetchImpl } = fakeApi();
  const lines = [];
  const summary = await seedDemo({ apiBase: API, token: "", apply: false, menu, readImage, fetchImpl, log: (l) => lines.push(l) });
  assert.deepEqual(calls.map((c) => `${c.method} ${c.route}`), ["GET /categories", "GET /item"]);
  assert.deepEqual(summary, { createdCategories: 0, createdItems: 0, skipped: 0, uploads: 0 });
  assert.ok(lines.some((l) => l.includes('would create item "Pepperoni"')));
});

test("apply uploads each photo once and creates categories, then their items", async () => {
  const { calls, fetchImpl } = fakeApi();
  const summary = await seedDemo({ apiBase: API, token: FAKE_TOKEN, apply: true, menu, readImage, fetchImpl, log: quiet });
  assert.deepEqual(summary, { createdCategories: 2, createdItems: 3, skipped: 0, uploads: 3 });
  const uploads = calls.filter((c) => c.route === "/upload/image");
  assert.equal(uploads.length, 3, "margherita.webp is used twice but uploaded once");
  const pizza = calls.find((c) => c.method === "POST" && c.route === "/categories");
  assert.equal(pizza.body.imageUrl, "https://res.cloudinary.com/fake/image/upload/v1/margherita.webp");
  const pepperoni = calls.find((c) => c.route === "/item" && c.body?.name === "Pepperoni");
  assert.equal(pepperoni.body.categoryId, "id1");
  assert.equal(pepperoni.body.price, 1300);
  assert.ok(calls.filter((c) => c.method === "POST").every((c) => c.auth === `Bearer ${FAKE_TOKEN}`));
});

test("existing categories and items are skipped (case-insensitive), so a rerun is safe", async () => {
  const { calls, fetchImpl } = fakeApi({
    categories: [{ _id: "cat-pizza", categoryName: "pizza" }],
    items: [{ name: "margherita" }],
  });
  const summary = await seedDemo({ apiBase: API, token: FAKE_TOKEN, apply: true, menu, readImage, fetchImpl, log: quiet });
  assert.deepEqual(summary, { createdCategories: 1, createdItems: 2, skipped: 2, uploads: 2 });
  const pepperoni = calls.find((c) => c.route === "/item" && c.body?.name === "Pepperoni");
  assert.equal(pepperoni.body.categoryId, "cat-pizza");
});

test("a failed upload stops the run with the API message and never prints the token", async () => {
  const { calls, fetchImpl } = fakeApi({ failUpload: true });
  await assert.rejects(
    seedDemo({ apiBase: API, token: FAKE_TOKEN, apply: true, menu, readImage, fetchImpl, log: quiet }),
    (error) => {
      assert.match(error.message, /POST \/upload\/image failed \(503\): Image upload is not configured/);
      assert.ok(!error.message.includes(FAKE_TOKEN));
      return true;
    }
  );
  assert.equal(calls.filter((c) => c.route === "/categories" && c.method === "POST").length, 0);
});

test("bad photos or a bad menu stop the run before any request", async () => {
  const { calls, fetchImpl } = fakeApi();
  await assert.rejects(
    seedDemo({ apiBase: API, token: FAKE_TOKEN, apply: true, menu, readImage: async () => Buffer.from("not an image"), fetchImpl, log: quiet }),
    /is not a WebP image/
  );
  await assert.rejects(
    seedDemo({ apiBase: API, token: FAKE_TOKEN, apply: true, menu, readImage: async () => webp(2 * 1024 * 1024 + 1), fetchImpl, log: quiet }),
    /larger than 2 MB/
  );
  const broken = { categories: [{ name: "", description: "x", image: "../secret.webp", items: [{ name: "A", description: "x", price: 0, image: "a.webp" }] }] };
  await assert.rejects(
    seedDemo({ apiBase: API, token: FAKE_TOKEN, apply: true, menu: broken, readImage, fetchImpl, log: quiet }),
    /categories\[0\]\.name.*categories\[0\]\.image.*items\[0\]\.price/
  );
  assert.equal(calls.length, 0);
});
