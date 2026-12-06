/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: "#4f46e5", // indigo-600, professional accent (auth pages)
          dark: "#4338ca",
        },
        // Metaloitte Labs brand palette (precious-metals identity)
        navy: {
          DEFAULT: "#0b2a5b",
          light: "#123a73",
          dark: "#071e42",
          deep: "#04122b",
        },
        gold: {
          DEFAULT: "#d9a528",
          light: "#f0c04b",
          dark: "#b5861b",
        },
      },
      boxShadow: {
        card: "0 1px 2px rgba(4, 18, 43, 0.06), 0 8px 24px rgba(4, 18, 43, 0.06)",
      },
    },
  },
  plugins: [],
};
