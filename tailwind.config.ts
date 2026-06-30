import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        qm: {
          navy: "#263238",
          ink: "#17201f",
          mist: "#f6f8f7",
          line: "#d8e0dd",
          accent: "#0f766e",
          warn: "#b45309",
          ok: "#15803d",
          soft: "#e7f3f1",
          clay: "#9a5b44",
        },
      },
      fontFamily: {
        sans: ["Aptos", "Inter", "Segoe UI Variable", "Segoe UI", "Roboto", "Helvetica", "Arial", "sans-serif"],
        mono: ["Cascadia Mono", "SFMono-Regular", "Consolas", "Liberation Mono", "monospace"],
        // Distinct typewriter face used only for worked calculations.
        calc: ['"Courier New"', "Courier", "Lucida Console", "monospace"],
      },
    },
  },
  plugins: [],
};

export default config;
