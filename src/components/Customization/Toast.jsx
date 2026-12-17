"use client";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";

const ToastContext = createContext(() => {});
const TOAST_MS = 2600;

// One polite live region for the whole page. It is always in the DOM, so
// screen readers announce each new message; the visible toast fades in
// with the shared motion tokens. A new message replaces the old one (last
// intent wins) and restarts the timer. It sits under the header, so it
// never covers the cart drawer's checkout button.
export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null);
  const timer = useRef(null);

  const show = useCallback((message, tone = "success") => {
    window.clearTimeout(timer.current);
    setToast({ message, tone, key: Date.now() });
    timer.current = window.setTimeout(() => setToast(null), TOAST_MS);
  }, []);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  return (
    <ToastContext.Provider value={show}>
      {children}
      <div
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className="pointer-events-none fixed inset-x-0 top-[4.75rem] z-[1100] flex justify-center px-4 md:top-[5.25rem]"
      >
        {toast && (
          <p
            key={toast.key}
            className={`motion-fade flex max-w-md items-center gap-2 rounded-full px-5 py-3 text-sm font-semibold shadow-lift ${
              toast.tone === "error" ? "bg-danger-50 text-danger-900" : "bg-ink-900 text-white"
            }`}
          >
            {toast.tone === "error" ? <AlertIcon /> : <CheckIcon />}
            {toast.message}
          </p>
        )}
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);

const iconProps = {
  "aria-hidden": true,
  width: 18,
  height: 18,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2.2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
};

function CheckIcon() {
  return (
    <svg {...iconProps} className="text-saffron-400">
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  );
}

function AlertIcon() {
  return (
    <svg {...iconProps}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7.5v5.5M12 16.5h.01" />
    </svg>
  );
}
