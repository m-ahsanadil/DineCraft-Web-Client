// Self-made brand mark (a pizza slice) and wordmark; no third-party logo.
export default function BrandLogo() {
  return (
    <span className="inline-flex items-center gap-2">
      <svg aria-hidden="true" width="32" height="32" viewBox="0 0 32 32" className="shrink-0">
        <circle cx="16" cy="16" r="16" fill="#B8321C" />
        <path d="M8 10.5c5-2.6 11-2.6 16 0L16 26z" fill="#F2A93B" />
        <path d="M8 10.5c5-2.6 11-2.6 16 0" stroke="#FBEEDC" strokeWidth="2.2" fill="none" strokeLinecap="round" />
        <circle cx="14" cy="14" r="1.6" fill="#B8321C" />
        <circle cx="18.5" cy="16.5" r="1.4" fill="#B8321C" />
        <circle cx="15.5" cy="19.5" r="1.2" fill="#B8321C" />
      </svg>
      <span className="font-display text-xl font-semibold tracking-tight text-ink-900 md:text-2xl">
        DineCraft
      </span>
    </span>
  );
}
