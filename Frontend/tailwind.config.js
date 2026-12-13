/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      colors: {
        navy: "#0f172a",
      },
      boxShadow: {
        card: "0 12px 32px rgb(15 23 42 / 0.06)",
      },
    },
  },
  plugins: [],
};
