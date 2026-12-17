import { test } from "node:test";
import assert from "node:assert/strict";

// The cloud name is read when the module loads; this file checks the rule
// without one, as on a deployment that stores images in Vercel Blob only.
delete process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
const { isAllowedImageUrl } = await import("../src/lib/images.js");

test("allows local images and Vercel Blob images in the upload folder", () => {
  for (const src of [
    "/images/hero-margherita.webp",
    "https://fakestore123.public.blob.vercel-storage.com/dinecraft/0b9d1c1e-2f3a-4b5c-8d9e-0123456789ab.webp",
  ]) {
    assert.equal(isAllowedImageUrl(src), true, src);
  }
});

test("refuses every other image URL", () => {
  for (const src of [
    undefined,
    "",
    "//evil.test/a.webp",
    "https://fakestore123.public.blob.vercel-storage.com/other/a.webp",
    "https://fakestore123.public.blob.vercel-storage.com/dinecraft",
    "https://fakestore123.private.blob.vercel-storage.com/dinecraft/a.webp",
    "https://a.b.public.blob.vercel-storage.com/dinecraft/a.webp",
    "https://fakestore123.public.blob.vercel-storage.com.evil.test/dinecraft/a.webp",
    "http://fakestore123.public.blob.vercel-storage.com/dinecraft/a.webp",
    "https://fakestore123.public.blob.vercel-storage.com:8443/dinecraft/a.webp",
    "https://user@fakestore123.public.blob.vercel-storage.com/dinecraft/a.webp",
    "https://res.cloudinary.com/fake-cloud/image/upload/a.webp",
    "javascript:alert(1)",
  ]) {
    assert.equal(isAllowedImageUrl(src), false, String(src));
  }
});

test("with a cloud name, also allows that Cloudinary upload folder", async () => {
  process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME = "fake-cloud";
  try {
    const withCloud = await import("../src/lib/images.js?with-cloud");
    assert.equal(withCloud.isAllowedImageUrl("https://res.cloudinary.com/fake-cloud/image/upload/v1/a.webp"), true);
    assert.equal(withCloud.isAllowedImageUrl("https://res.cloudinary.com/other-cloud/image/upload/v1/a.webp"), false);
    assert.equal(
      withCloud.isAllowedImageUrl("https://fakestore123.public.blob.vercel-storage.com/dinecraft/a.webp"),
      true
    );
  } finally {
    delete process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  }
});
