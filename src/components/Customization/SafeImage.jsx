"use client";
import Image from "next/image";
import { useState } from "react";
import { isAllowedImageUrl } from "@/src/lib/images";

// next/image that never crashes on an unlisted host and falls back to a
// designed placeholder (a self-made plate illustration on the warm brand
// colours) when the image is not allowed or fails to load. With alt="" the
// image and its placeholder are decorative and hidden from screen readers.
export default function SafeImage({ src, alt, fill, className = "", ...rest }) {
  const [failedSrc, setFailedSrc] = useState(null);

  if (!isAllowedImageUrl(src) || failedSrc === src) {
    const a11y = alt ? { role: "img", "aria-label": alt } : { "aria-hidden": true };
    return (
      <span
        {...a11y}
        className={`flex items-center justify-center overflow-hidden bg-gradient-to-br from-cream-100 to-saffron-100 ${className}`}
        style={fill ? { position: "absolute", inset: 0 } : undefined}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 64 64"
          className="h-3/5 max-h-28 w-3/5 max-w-28"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M26 8c-2 3 2 5 0 8M32 6c-2 3 2 5 0 8M38 8c-2 3 2 5 0 8" stroke="#D9A05B" strokeWidth="2" />
          <ellipse cx="32" cy="40" rx="24" ry="14" fill="#FFF8EF" stroke="#E2C9A6" strokeWidth="2" />
          <ellipse cx="32" cy="38" rx="15" ry="8" fill="#F2A93B" opacity="0.55" />
          <circle cx="27" cy="37" r="2.4" fill="#B8321C" opacity="0.7" />
          <circle cx="35" cy="35" r="2" fill="#B8321C" opacity="0.7" />
          <circle cx="36" cy="40.5" r="1.8" fill="#2F6B3A" opacity="0.6" />
          <circle cx="29.5" cy="41.5" r="1.5" fill="#2F6B3A" opacity="0.6" />
        </svg>
      </span>
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill={fill}
      className={className}
      onError={() => setFailedSrc(src)}
      {...rest}
    />
  );
}
