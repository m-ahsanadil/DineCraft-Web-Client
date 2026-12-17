import type { Config } from "tailwindcss";

// DineCraft design tokens: one warm palette (every text pair is WCAG AA, see
// README "Design system") and one motion system ("warm and smooth"). Motion
// values live in app/globals.css as CSS variables so CSS and components share
// them; Tailwind only exposes them as utilities.
const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        cream: { 50: "#FFF8EF", 100: "#FBEEDC", 200: "#F3E0C7" },
        ink: { 900: "#2A1F1A", 700: "#5E4E44", 500: "#7A675B" },
        line: "#E8D9C6",
        tomato: { 50: "#FDECE7", 600: "#B8321C", 700: "#962713" },
        saffron: { 100: "#FDEBC8", 400: "#F2A93B", 800: "#7A4A06" },
        basil: { 50: "#E6F2E4", 600: "#2F6B3A", 900: "#1E4A27" },
        danger: { 50: "#FDECEA", 600: "#B42318", 900: "#7A1A10" },
        focus: "#1D4ED8",
      },
      fontFamily: {
        display: ["var(--font-display)", "Georgia", "serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
      transitionDuration: {
        micro: "var(--motion-micro)",
        element: "var(--motion-element)",
        exit: "var(--motion-exit)",
        page: "var(--motion-page)",
      },
      transitionTimingFunction: {
        "warm-out": "var(--ease-out)",
        "warm-in": "var(--ease-in)",
        "warm-in-out": "var(--ease-in-out)",
      },
      boxShadow: {
        card: "0 1px 2px rgba(42, 31, 26, 0.06), 0 4px 16px rgba(42, 31, 26, 0.06)",
        lift: "0 2px 4px rgba(42, 31, 26, 0.08), 0 12px 28px rgba(42, 31, 26, 0.12)",
      },
      maxWidth: {
        page: "72rem",
      },
    },
  },
  plugins: [],
};
export default config;
