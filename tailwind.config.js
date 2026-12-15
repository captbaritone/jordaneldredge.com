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
      colors: {
        ink: "#212121",
        muted: "#757575",
        paper: "#fff",
        // The brand accent, Spruce. Its RGB channels live in --accent-rgb
        // (styles/globals.css) so CSS can use it with any alpha.
        accent: "rgb(var(--accent-rgb) / <alpha-value>)",
        rule: "#e0e0e0",
        "rule-strong": "#c4c4c4",
      },
    },
  },
  plugins: [],
};
