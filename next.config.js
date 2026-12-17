/** @type {import('next').NextConfig} */

// Menu images may only come from this shop's Cloudinary folder
// (NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME, read at build time). Without a valid
// cloud name no remote image is allowed and the site shows placeholders.
const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
const hasCloudName =
  typeof cloudName === "string" && /^[A-Za-z0-9_-]{1,64}$/.test(cloudName);

module.exports = {
  poweredByHeader: false,
  images: {
    remotePatterns: hasCloudName
      ? [
          {
            protocol: "https",
            hostname: "res.cloudinary.com",
            port: "",
            pathname: `/${cloudName}/image/upload/**`,
          },
        ]
      : [],
  },
};
