import React from "react";

// Text-only brand mark, so the site ships no third-party logo image.
export default function BrandLogo() {
  return (
    <span className="flex h-full w-full items-center justify-center text-center font-extrabold leading-none tracking-tight text-red-600 text-[11px] md:text-sm lg:text-base">
      DineCraft
    </span>
  );
}
