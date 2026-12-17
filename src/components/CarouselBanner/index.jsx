"use client";
import React from "react";
import { Carousel } from "react-responsive-carousel";
import "react-responsive-carousel/lib/styles/carousel.min.css";

// Self-made promo slides (CSS and text only, no third-party artwork).
// Phase 3 replaces them with the new design.
const SLIDES = [
  {
    id: "fresh",
    title: "Baked fresh for every order",
    text: "Your pizza goes into the oven when you order, not before.",
    className: "from-red-700 via-red-600 to-orange-500",
  },
  {
    id: "pay",
    title: "Pay cash or card on delivery",
    text: "Pick your payment method at checkout. No account needed.",
    className: "from-amber-500 via-orange-500 to-red-600",
  },
  {
    id: "menu",
    title: "Find your favourite fast",
    text: "Search the menu by name and build your order in a few taps.",
    className: "from-gray-900 via-gray-800 to-red-700",
  },
];

export default function CarouselBanner() {
  return (
    <section aria-label="Promotions">
      <Carousel
        showThumbs={false}
        showStatus={false}
        infiniteLoop
        autoPlay={false}
        swipeable
        emulateTouch
      >
        {SLIDES.map((slide) => (
          <div
            key={slide.id}
            className={`flex h-48 md:h-64 lg:h-80 flex-col items-center justify-center gap-3 bg-gradient-to-r px-8 text-center text-white ${slide.className}`}
          >
            <h2 className="text-2xl md:text-4xl lg:text-5xl font-extrabold tracking-tight">
              {slide.title}
            </h2>
            <p className="max-w-xl text-sm md:text-lg opacity-90">{slide.text}</p>
          </div>
        ))}
      </Carousel>
    </section>
  );
}
