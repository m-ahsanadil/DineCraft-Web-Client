#!/usr/bin/env node
// Seeds the demo menu (seed/menu.json) with the photos in seed/images.
//
// Photos are uploaded through the API's admin upload route (POST
// /upload/image), so they land in the shop's image store (Vercel Blob or
// Cloudinary) and the store's keys stay on the API. Categories and items that already exist
// (same name, any case) are left alone, so running it twice is safe.
//
// Dry run by default: it only reads the menu and checks the photos and the
// API. Pass --apply to upload and create.
//
//   DINECRAFT_API_BASE_URL=https://<api-host>/api/v1 \
//   DINECRAFT_ADMIN_TOKEN=<admin access token> \
//   npm run seed:demo -- --apply
//
// The token comes from POST /admin/login. It is only sent to the API and
// never printed.
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const MAX_IMAGE_BYTES = 2 * 1024 * 1024; // the API's upload limit
const IMAGE_NAME = /^[a-z0-9-]+\.webp$/;
const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "[::1]"]);

// Reads and checks the settings; throws an Error with a readable message.
export const parseConfig = (env, argv) => {
  const apply = argv.includes("--apply");
  const unknown = argv.filter((arg) => arg !== "--apply");
  if (unknown.length > 0) throw new Error(`Unknown argument: ${unknown[0]}`);

  const raw = env.DINECRAFT_API_BASE_URL;
  if (!raw) throw new Error("DINECRAFT_API_BASE_URL is required");
  let url;
  try {
    url = new URL(raw);
  } catch {
    throw new Error("DINECRAFT_API_BASE_URL is not a valid URL");
  }
  const local = LOCAL_HOSTS.has(url.hostname);
  if (!(url.protocol === "https:" || (url.protocol === "http:" && local))) {
    throw new Error("DINECRAFT_API_BASE_URL must use https (http only for localhost)");
  }
  if (url.username || url.password || url.search || url.hash) {
    throw new Error("DINECRAFT_API_BASE_URL must not contain credentials, a query or a fragment");
  }

  const token = env.DINECRAFT_ADMIN_TOKEN ?? "";
  if (apply && token.trim() === "") throw new Error("DINECRAFT_ADMIN_TOKEN is required with --apply");
  return { apiBase: url.href.replace(/\/+$/, ""), token, apply };
};

// Checks the menu file's shape before anything is sent.
export const validateMenu = (menu) => {
  const problems = [];
  const text = (value, field) => {
    if (typeof value !== "string" || value.trim() === "") problems.push(`${field} must be a non-empty string`);
  };
  const image = (value, field) => {
    if (typeof value !== "string" || !IMAGE_NAME.test(value)) problems.push(`${field} must be a file name like "dish.webp"`);
  };
  if (!Array.isArray(menu?.categories) || menu.categories.length === 0) {
    return ["categories must be a non-empty array"];
  }
  menu.categories.forEach((category, c) => {
    const at = `categories[${c}]`;
    text(category?.name, `${at}.name`);
    text(category?.description, `${at}.description`);
    image(category?.image, `${at}.image`);
    if (!Array.isArray(category?.items)) {
      problems.push(`${at}.items must be an array`);
      return;
    }
    category.items.forEach((item, i) => {
      const itemAt = `${at}.items[${i}]`;
      text(item?.name, `${itemAt}.name`);
      text(item?.description, `${itemAt}.description`);
      image(item?.image, `${itemAt}.image`);
      if (typeof item?.price !== "number" || !Number.isFinite(item.price) || item.price <= 0) {
        problems.push(`${itemAt}.price must be a number greater than 0`);
      }
    });
  });
  return problems;
};

const isWebp = (bytes) =>
  bytes.length > 12 &&
  bytes.toString("ascii", 0, 4) === "RIFF" &&
  bytes.toString("ascii", 8, 12) === "WEBP";

// Uploads the photos and creates what is missing. Everything external is
// injected (fetchImpl, readImage, log) so the logic can be tested offline.
export async function seedDemo({ apiBase, token, apply, menu, readImage, fetchImpl = fetch, log = console.log }) {
  const problems = validateMenu(menu);
  if (problems.length > 0) throw new Error(`seed/menu.json is invalid: ${problems.join("; ")}`);

  const call = async (method, route, body) => {
    const headers = token ? { Authorization: `Bearer ${token}` } : {};
    let payload;
    if (body instanceof FormData) payload = body;
    else if (body !== undefined) {
      headers["Content-Type"] = "application/json";
      payload = JSON.stringify(body);
    }
    const response = await fetchImpl(`${apiBase}${route}`, { method, headers, body: payload });
    let json = null;
    try {
      json = await response.json();
    } catch {
      // Non-JSON answer: reported by status below.
    }
    if (!response.ok) {
      const message = typeof json?.message === "string" ? json.message : "no message";
      throw new Error(`${method} ${route} failed (${response.status}): ${message}`);
    }
    return json?.data;
  };

  // Every photo is read and checked first, so a bad file stops the run
  // before anything is created.
  const files = new Map();
  for (const category of menu.categories) {
    for (const name of [category.image, ...category.items.map((item) => item.image)]) {
      if (files.has(name)) continue;
      const bytes = await readImage(name);
      if (!isWebp(bytes)) throw new Error(`seed/images/${name} is not a WebP image`);
      if (bytes.length > MAX_IMAGE_BYTES) throw new Error(`seed/images/${name} is larger than 2 MB`);
      files.set(name, bytes);
    }
  }

  const existingCategories = new Map(
    (await call("GET", "/categories") ?? []).map((category) => [String(category.categoryName).toLowerCase(), category._id])
  );
  const existingItems = new Set((await call("GET", "/item") ?? []).map((item) => String(item.name).toLowerCase()));

  const uploaded = new Map();
  const imageUrl = async (name) => {
    if (!uploaded.has(name)) {
      const form = new FormData();
      form.append("image", new Blob([files.get(name)], { type: "image/webp" }), name);
      const data = await call("POST", "/upload/image", form);
      if (typeof data?.imageUrl !== "string") throw new Error(`Upload of ${name} returned no imageUrl`);
      uploaded.set(name, data.imageUrl);
    }
    return uploaded.get(name);
  };

  const summary = { createdCategories: 0, createdItems: 0, skipped: 0, uploads: 0 };
  for (const category of menu.categories) {
    let categoryId = existingCategories.get(category.name.toLowerCase());
    if (categoryId) {
      summary.skipped += 1;
      log(`skip category "${category.name}" (exists)`);
    } else if (!apply) {
      log(`would create category "${category.name}" with ${category.image}`);
    } else {
      const created = await call("POST", "/categories", {
        categoryName: category.name,
        description: category.description,
        imageUrl: await imageUrl(category.image),
      });
      categoryId = created?._id;
      summary.createdCategories += 1;
      log(`created category "${category.name}"`);
    }

    for (const item of category.items) {
      if (existingItems.has(item.name.toLowerCase())) {
        summary.skipped += 1;
        log(`skip item "${item.name}" (exists)`);
      } else if (!apply) {
        log(`would create item "${item.name}" (Rs. ${item.price}) with ${item.image}`);
      } else {
        if (!categoryId) throw new Error(`No id for category "${category.name}"`);
        await call("POST", "/item", {
          name: item.name,
          description: item.description,
          price: item.price,
          imageUrl: await imageUrl(item.image),
          categoryId,
        });
        summary.createdItems += 1;
        log(`created item "${item.name}"`);
      }
    }
  }
  summary.uploads = uploaded.size;
  return summary;
}

async function main() {
  const config = parseConfig(process.env, process.argv.slice(2));
  const menu = JSON.parse(await readFile(path.join(ROOT, "seed", "menu.json"), "utf8"));
  const readImage = (name) => readFile(path.join(ROOT, "seed", "images", name));
  console.log(config.apply ? "Seeding the demo menu..." : "Dry run (no changes). Add --apply to seed.");
  const summary = await seedDemo({ ...config, menu, readImage });
  console.log(
    `Done: ${summary.createdCategories} categories and ${summary.createdItems} items created, ` +
      `${summary.uploads} photos uploaded, ${summary.skipped} already present.`
  );
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error) => {
    console.error(`seed-demo: ${error.message}`);
    process.exitCode = 1;
  });
}
