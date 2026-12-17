"use client";
import Image from "next/image";
import { useState } from "react";
import { isAllowedImageUrl } from "@/src/lib/images";

// next/image that never crashes on an unlisted host and falls back to a
// neutral placeholder when the image is not allowed or fails to load.
export default function SafeImage({ src, alt, fill, className = "", ...rest }) {
  const [failedSrc, setFailedSrc] = useState(null);

  if (!isAllowedImageUrl(src) || failedSrc === src) {
    return (
      <span
        role="img"
        aria-label={alt}
        className={`flex items-center justify-center bg-gray-200 text-gray-400 ${className}`}
        style={fill ? { position: "absolute", inset: 0 } : undefined}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className="h-1/2 w-1/2 max-h-16 max-w-16"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="12" cy="13" r="7" />
          <circle cx="12" cy="13" r="3.5" />
          <path d="M4 3v5a2 2 0 0 0 2 2M6 3v7M20 3c-1.5 1-2 3-2 5h2V3z" />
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
