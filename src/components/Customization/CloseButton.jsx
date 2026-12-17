import { forwardRef } from "react";

// Round icon button; `label` is its accessible name (e.g. "Close cart").
const CloseButton = forwardRef(function CloseButton({ label, onClick }, ref) {
  return (
    <button
      ref={ref}
      type="button"
      onClick={onClick}
      aria-label={label}
      className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-ink-700 transition-colors duration-micro ease-warm-out hover:bg-cream-100 hover:text-ink-900"
    >
      <svg aria-hidden="true" width="16" height="16" viewBox="0 0 14 14" fill="none">
        <path
          stroke="currentColor"
          strokeLinecap="round"
          strokeWidth="2"
          d="m1 1 12 12M13 1 1 13"
        />
      </svg>
    </button>
  );
});

export default CloseButton;
