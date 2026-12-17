// Accessible payment choice: real radio buttons with visible labels and
// inline SVG icons (no third-party logos).
const METHODS = [
  { value: "cash", label: "Cash on delivery", hint: "Pay the rider in cash", Icon: CashIcon },
  { value: "card", label: "Card on delivery", hint: "The rider brings a card machine", Icon: CardIcon },
];

export default function PaymentMethodPicker({ value, onChange, error }) {
  return (
    <fieldset aria-describedby={error ? "paymentMethod-error" : undefined}>
      <legend className="sr-only">Payment method</legend>
      <div className="grid gap-3 sm:grid-cols-2">
        {METHODS.map(({ value: method, label, hint, Icon }) => {
          const checked = value === method;
          return (
            <label
              key={method}
              className={`flex min-h-[56px] cursor-pointer items-center gap-3 rounded-xl border-2 px-4 py-3 transition-colors duration-micro ease-warm-out focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-focus ${
                checked ? "border-tomato-600 bg-tomato-50" : "border-line bg-white hover:border-ink-500"
              }`}
            >
              <input
                type="radio"
                name="paymentMethod"
                value={method}
                checked={checked}
                onChange={() => onChange(method)}
                className="h-5 w-5 shrink-0 accent-tomato-600"
              />
              <span className={checked ? "text-tomato-700" : "text-ink-700"}>
                <Icon />
              </span>
              <span>
                <span className="block font-semibold text-ink-900">{label}</span>
                <span className="block text-sm text-ink-700">{hint}</span>
              </span>
            </label>
          );
        })}
      </div>
      {error && (
        <p id="paymentMethod-error" className="mt-2 text-sm font-medium text-danger-600">
          {error}
        </p>
      )}
    </fieldset>
  );
}

const iconProps = {
  "aria-hidden": true,
  width: 24,
  height: 24,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round",
  strokeLinejoin: "round",
};

function CashIcon() {
  return (
    <svg {...iconProps}>
      <rect x="2" y="6" width="20" height="12" rx="2" />
      <circle cx="12" cy="12" r="2.5" />
      <path d="M6 10v4M18 10v4" />
    </svg>
  );
}

function CardIcon() {
  return (
    <svg {...iconProps}>
      <rect x="2" y="5" width="20" height="14" rx="2" />
      <path d="M2 10h20M6 15h4" />
    </svg>
  );
}
