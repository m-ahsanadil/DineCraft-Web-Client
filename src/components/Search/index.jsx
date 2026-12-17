// Labelled menu search; filtering happens as you type.
export default function Search({ value, setSearchItem }) {
  return (
    <div className="relative w-full md:max-w-sm">
      <label htmlFor="menu-search" className="sr-only">
        Search the menu
      </label>
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-500"
        fill="currentColor"
        viewBox="0 0 20 20"
      >
        <path
          fillRule="evenodd"
          d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a.75.75 0 01-1.06 1.06l-4.817-4.817A6 6 0 012 8z"
          clipRule="evenodd"
        />
      </svg>
      <input
        id="menu-search"
        type="search"
        value={value}
        onChange={(e) => setSearchItem(e.target.value)}
        placeholder="Search pizza, pasta, desserts"
        autoComplete="off"
        className="field rounded-full pl-11"
      />
    </div>
  );
}
