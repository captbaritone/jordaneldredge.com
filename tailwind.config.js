const defaultTheme = require("tailwindcss/defaultTheme");

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./pages/**/*.js",
    "./pages/**/*.ts",
    "./pages/**/*.tsx",
    "./app/**/*.js",
    "./app/**/*.ts",
    "./app/**/*.tsx",
    "./lib/components/**/*.js",
    "./lib/components/**/*.ts",
    "./lib/components/**/*.tsx",
    "./_pages/*.md",
    "./_posts/*.md",
  ],
  // dark: follows the system setting, on main-layout pages only, matching the
  // dark palette in styles/globals.css.
  darkMode: [
    "variant",
    "@media (prefers-color-scheme: dark) { &:is(:root:has(.site-shell) *) }",
  ],
  theme: {
    extend: {
      fontFamily: {
        // Pages inside the main layout are set in the serif; Inter is kept
        // for tables and the standalone pages.
        serif: [
          "var(--font-serif)",
          "Palatino",
          "Palatino Linotype",
          "Book Antiqua",
          "Georgia",
          "serif",
        ],
        sans: ["var(--font-inter)", ...defaultTheme.fontFamily.sans],
        mono: ["var(--font-inconsolata)", ...defaultTheme.fontFamily.mono],
      },
      // The type scale itself lives in CSS variables in styles/globals.css.
      fontSize: {
        body: ["var(--text-body)", "var(--leading-body)"],
        small: ["var(--text-small)", "var(--leading-small)"],
        "site-name": ["var(--text-site-name)", "1"],
      },
      // The values, light and dark, live in styles/globals.css as RGB
      // channels, so these take Tailwind's opacity modifiers.
      colors: {
        ink: "rgb(var(--ink-rgb) / <alpha-value>)",
        muted: "rgb(var(--muted-rgb) / <alpha-value>)",
        paper: "rgb(var(--paper-rgb) / <alpha-value>)",
        // The brand accent, Spruce.
        accent: "rgb(var(--accent-rgb) / <alpha-value>)",
        rule: "rgb(var(--rule-rgb) / <alpha-value>)",
        "rule-strong": "rgb(var(--rule-strong-rgb) / <alpha-value>)",
      },
    },
  },
  plugins: [],
};
