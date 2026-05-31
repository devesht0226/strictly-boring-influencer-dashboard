/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        sb: {
          bg: "#0f0f0f",
          card: "#1a1a1a",
          border: "#2a2a2a",
          accent: "#f5f5f5",
          muted: "#888888",
          good: "#22c55e",
          warn: "#eab308",
          bad: "#ef4444",
        },
      },
    },
  },
  plugins: [],
};
