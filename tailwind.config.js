/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "sans-serif"],
        mono: ['"JetBrains Mono"', "monospace"],
      },
      // Custom palette — tight, professional, dark zinc-based
      colors: {
        app: {
          bg:      "#0a0a0c",   // near-black base
          card:    "#111114",   // card surface
          surface: "#18181c",   // elevated surface (table head, inputs)
          border:  "#2a2a32",   // default border
          muted:   "#3a3a44",   // muted border / hover
        },
      },
    },
  },
  plugins: [],
};
