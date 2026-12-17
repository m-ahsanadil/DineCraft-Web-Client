/** @type {import('next').NextConfig} */

// Menu images may only come from this shop's Cloudinary folder
// (NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME, read at build time) or from the
// "dinecraft/" folder of a public Vercel Blob store (the API accepts only its
// own store's URLs). Anything else shows a placeholder in the site.
const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
const hasCloudName =
  typeof cloudName === "string" && /^[A-Za-z0-9_-]{1,64}$/.test(cloudName);

// The API origin is the only place the browser may send requests to besides
// this site (from NEXT_PUBLIC_API_BASE_URL, read at build time).
const apiOrigin = (() => {
  try {
    return new URL(process.env.NEXT_PUBLIC_API_BASE_URL).origin;
  } catch {
    return "";
  }
})();

// Next.js inlines its bootstrap scripts, so script-src needs 'unsafe-inline';
// the dev server additionally needs 'unsafe-eval' for fast refresh.
const isDev = process.env.NODE_ENV !== "production";
const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://res.cloudinary.com",
  "font-src 'self' data:",
  `connect-src 'self'${apiOrigin ? ` ${apiOrigin}` : ""}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Content-Security-Policy", value: contentSecurityPolicy },
];

module.exports = {
  poweredByHeader: false,
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.public.blob.vercel-storage.com",
        port: "",
        pathname: "/dinecraft/**",
      },
      ...(hasCloudName
        ? [
            {
              protocol: "https",
              hostname: "res.cloudinary.com",
              port: "",
              pathname: `/${cloudName}/image/upload/**`,
            },
          ]
        : []),
    ],
  },
};
