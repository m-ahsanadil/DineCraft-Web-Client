import Image from "next/image";

// Home hero: one message, one action, one focal motion (the photo settles
// in once). Text enters first, in an overlapping stagger; everything is
// CSS-only, so it shows without scripts and is instant with reduced motion.
// Photo credit: see CREDITS.md.
const PROMISES = [
  { text: "Baked when you order", Icon: OvenIcon },
  { text: "Cash or card on delivery", Icon: WalletIcon },
  { text: "No account needed", Icon: SmileIcon },
];

export default function Hero() {
  return (
    <section aria-labelledby="hero-heading" className="overflow-hidden border-b border-line bg-cream-100">
      <div className="mx-auto grid max-w-page items-center gap-8 px-4 py-10 md:grid-cols-[1.1fr_0.9fr] md:px-6 md:py-16 lg:py-20">
        <div>
          <p className="motion-rise text-sm font-semibold uppercase tracking-[0.14em] text-tomato-700" style={{ "--i": 0 }}>
            Fresh from our kitchen
          </p>
          <h1
            id="hero-heading"
            className="motion-rise mt-3 font-display text-[2.375rem] font-semibold leading-[1.08] tracking-tight text-ink-900 sm:text-5xl lg:text-6xl"
            style={{ "--i": 1 }}
          >
            Warm food, made when you order.
          </h1>
          <p className="motion-rise mt-4 max-w-xl text-lg text-ink-700" style={{ "--i": 2 }}>
            Pizza, pasta and desserts baked to order and delivered hot to your door. Pay with cash or
            card when it arrives.
          </p>
          <div className="motion-rise mt-7 flex flex-wrap items-center gap-3" style={{ "--i": 3 }}>
            <a href="#menu" className="btn btn-primary px-7 text-lg">
              See the menu
            </a>
          </div>
          <ul className="motion-rise mt-8 grid gap-3 text-ink-900 sm:grid-cols-3" style={{ "--i": 4 }}>
            {PROMISES.map(({ text, Icon }) => (
              <li key={text} className="flex items-center gap-2 text-sm font-medium">
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-tomato-700 shadow-card">
                  <Icon />
                </span>
                {text}
              </li>
            ))}
          </ul>
        </div>
        <div className="relative mx-auto aspect-square w-full max-w-[18rem] sm:max-w-sm md:max-w-md">
          <div aria-hidden="true" className="absolute inset-0 rounded-full bg-saffron-400/30" />
          <div className="motion-settle absolute inset-[5%] overflow-hidden rounded-full bg-cream-200 shadow-lift">
            <Image
              src="/images/hero-margherita.webp"
              alt="A freshly baked margherita pizza with basil on a wooden board"
              fill
              priority
              sizes="(max-width: 640px) 288px, (max-width: 768px) 384px, 448px"
              className="object-cover"
            />
          </div>
        </div>
      </div>
    </section>
  );
}

const iconProps = {
  "aria-hidden": true,
  width: 18,
  height: 18,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.9,
  strokeLinecap: "round",
  strokeLinejoin: "round",
};

function OvenIcon() {
  return (
    <svg {...iconProps}>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <path d="M3 9h18M8 13.5c1.5 1 3 1 4 0s2.5-1 4 0" />
    </svg>
  );
}

function WalletIcon() {
  return (
    <svg {...iconProps}>
      <rect x="3" y="6" width="18" height="13" rx="2" />
      <path d="M16 12.5h2M3 9.5h18" />
    </svg>
  );
}

function SmileIcon() {
  return (
    <svg {...iconProps}>
      <circle cx="12" cy="12" r="9" />
      <path d="M8.5 14c2 2 5 2 7 0M9 9.5h.01M15 9.5h.01" />
    </svg>
  );
}
