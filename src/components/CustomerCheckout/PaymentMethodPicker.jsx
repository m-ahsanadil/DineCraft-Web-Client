// Accessible payment choice: real radio buttons with visible labels and
// inline SVG icons (no third-party logos).
const METHODS = [
  { value: "cash", label: "Cash on delivery", Icon: CashIcon },
  { value: "card", label: "Card on delivery", Icon: CardIcon },
];

export default function PaymentMethodPicker({ value, onChange, error }) {
  return (
    <fieldset aria-describedby={error ? "paymentMethod-error" : undefined}>
      <legend className="text-sm font-medium mb-2">Payment method</legend>
      <div className="flex flex-wrap gap-3">
        {METHODS.map(({ value: method, label, Icon }) => (
          <label
            key={method}
            className={`flex cursor-pointer items-center gap-2 rounded-md border px-4 py-2 focus-within:ring-2 focus-within:ring-blue-500 ${
              value === method ? "border-red-600 bg-red-50" : "border-gray-300 bg-white"
            }`}
          >
            <input
              type="radio"
              name="paymentMethod"
              value={method}
              checked={value === method}
              onChange={() => onChange(method)}
              className="accent-red-600"
            />
            <Icon />
            <span>{label}</span>
          </label>
        ))}
      </div>
      {error && (
        <p id="paymentMethod-error" className="mt-1 text-sm text-red-700">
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
