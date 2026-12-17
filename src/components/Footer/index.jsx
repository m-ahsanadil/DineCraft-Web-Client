export default function Footer() {
  return (
    <footer className="border-t border-line bg-cream-100">
      <div className="mx-auto flex max-w-page flex-col gap-2 px-4 py-8 text-sm text-ink-700 md:flex-row md:items-center md:justify-between md:px-6">
        <p>
          <span className="font-display text-base font-semibold text-ink-900">DineCraft</span> · Fresh food,
          delivered warm.
        </p>
        <p>Pay with cash or card when your order arrives.</p>
      </div>
    </footer>
  );
}
