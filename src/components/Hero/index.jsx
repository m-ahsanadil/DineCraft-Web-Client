// Home hero: one message, one action, one focal motion (the illustration
// settles in once). Text enters first, in an overlapping stagger; everything
// is CSS-only, so it shows without scripts and is instant with reduced motion.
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
        <div className="mx-auto w-full max-w-[18rem] sm:max-w-sm md:max-w-md" aria-hidden="true">
          <PizzaIllustration />
        </div>
      </div>
    </section>
  );
}

// Self-made illustration (no photo or third-party artwork).
function PizzaIllustration() {
  const pepperoni = [
    [140, 112], [188, 96], [226, 140], [118, 168], [170, 160], [214, 196], [150, 214], [196, 238], [108, 222], [244, 174],
  ];
  const basil = [
    [160, 128, -20], [204, 122, 30], [130, 196, 10], [186, 206, -35], [232, 222, 15], [100, 150, 40],
  ];
  return (
    <svg viewBox="0 0 340 340" className="h-auto w-full">
      <circle cx="170" cy="170" r="168" fill="#F2A93B" opacity="0.28" />
      <g className="motion-settle">
        <circle cx="170" cy="174" r="146" fill="#2A1F1A" opacity="0.08" />
        <circle cx="170" cy="168" r="146" fill="#D99A4E" />
        <circle cx="170" cy="168" r="132" fill="#C2361F" />
        <circle cx="170" cy="168" r="124" fill="#F6D27A" />
        <path d="M86 130c20-10 30 8 50 0s34-16 54-4 40 6 58 18M80 196c22 8 40-12 62-2s42 22 68 8 38-4 52 8" stroke="#FBE7B0" strokeWidth="10" strokeLinecap="round" fill="none" opacity="0.7" />
        {pepperoni.map(([x, y]) => (
          <g key={`${x}-${y}`}>
            <circle cx={x} cy={y} r="15" fill="#B8321C" />
            <circle cx={x - 4} cy={y - 4} r="3" fill="#962713" />
            <circle cx={x + 5} cy={y + 3} r="2.2" fill="#962713" />
          </g>
        ))}
        {basil.map(([x, y, r]) => (
          <ellipse key={`${x}-${y}`} cx={x} cy={y} rx="9" ry="5" fill="#2F6B3A" transform={`rotate(${r} ${x} ${y})`} />
        ))}
        <path d="M170 168L170 44M170 168L277 230M170 168L63 230" stroke="#E9B865" strokeWidth="2" opacity="0.8" />
      </g>
    </svg>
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
