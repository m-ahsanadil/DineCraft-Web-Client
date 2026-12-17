// Same rule as next.config.js and the API: only local images, images in
// this shop's Cloudinary upload folder or images in the "dinecraft/" folder
// of a public Vercel Blob store are rendered with next/image, so an
// unexpected URL in the data shows a placeholder instead of crashing.
const CLOUD_NAME_PATTERN = /^[A-Za-z0-9_-]{1,64}$/;
const BLOB_HOST_PATTERN = /^[a-z0-9]{1,64}\.public\.blob\.vercel-storage\.com$/;
const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
const hasCloudName =
  typeof cloudName === "string" && CLOUD_NAME_PATTERN.test(cloudName);

export const isAllowedImageUrl = (src) => {
  if (typeof src !== "string" || src === "") return false;
  if (src.startsWith("/") && !src.startsWith("//")) return true;
  try {
    const url = new URL(src);
    if (
      url.protocol !== "https:" ||
      url.port !== "" ||
      url.username !== "" ||
      url.password !== ""
    ) {
      return false;
    }
    if (BLOB_HOST_PATTERN.test(url.hostname)) {
      return url.pathname.startsWith("/dinecraft/");
    }
    return (
      hasCloudName &&
      url.hostname === "res.cloudinary.com" &&
      url.pathname.startsWith(`/${cloudName}/image/upload/`)
    );
  } catch {
    return false;
  }
};
