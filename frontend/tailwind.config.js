/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: {
          50: "#f2f7f6",
          100: "#dfeae7",
          200: "#bfd6d0",
          300: "#94b8af",
          400: "#65938a",
          500: "#46766d",
          600: "#345d56",
          700: "#2a4a45",
          800: "#1f3633",
          900: "#142523",
          950: "#0a1514",
        },
        amber: {
          50: "#fff8ec",
          100: "#ffecc7",
          200: "#ffd98a",
          300: "#ffc04d",
          400: "#fda928",
          500: "#f5900f",
          600: "#d8730a",
          700: "#b3550c",
          800: "#8f4310",
          900: "#763810",
        },
        coral: {
          400: "#f5746a",
          500: "#e8493e",
          600: "#cc3328",
        },
      },
      fontFamily: {
        display: ["'Space Grotesk'", "system-ui", "sans-serif"],
        sans: ["'Inter'", "system-ui", "sans-serif"],
        mono: ["'JetBrains Mono'", "monospace"],
      },
      boxShadow: {
        soft: "0 2px 12px -2px rgba(20, 37, 35, 0.08)",
        card: "0 4px 24px -4px rgba(20, 37, 35, 0.12)",
      },
    },
  },
  plugins: [],
};
