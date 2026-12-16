/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: { sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"] },
      colors: {
        sidebar: "#111111",
        page: "#F4F5F7",
        primary: { DEFAULT: "#2563EB", dark: "#1D4ED8", light: "#8FB2E3", soft: "#E8F0FB" },
        accent: { pink: "#E5B8E0", green: "#22C55E", amber: "#F5A524" },
      },
      borderRadius: { card: "20px" },
      boxShadow: { card: "0 1px 3px rgba(0,0,0,0.05)" },
    },
  },
  plugins: [],
};
