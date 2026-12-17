// Same rule as next.config.js and the API: only local images or images in
// this shop's Cloudinary upload folder are rendered with next/image, so an
// unexpected URL in the data shows a placeholder instead of crashing.
const CLOUD_NAME_PATTERN = /^[A-Za-z0-9_-]{1,64}$/;
const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;

export const isAllowedImageUrl = (src) => {
  if (typeof src !== "string" || src === "") return false;
  if (src.startsWith("/") && !src.startsWith("//")) return true;
  if (typeof cloudName !== "string" || !CLOUD_NAME_PATTERN.test(cloudName)) {
    return false;
  }
  try {
    const url = new URL(src);
    return (
      url.protocol === "https:" &&
      url.hostname === "res.cloudinary.com" &&
      url.port === "" &&
      url.username === "" &&
      url.password === "" &&
      url.pathname.startsWith(`/${cloudName}/image/upload/`)
    );
  } catch {
    return false;
  }
};
