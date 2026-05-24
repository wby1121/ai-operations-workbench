/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./sidepanel.tsx",
    "./src/**/*.{ts,tsx}",
    "./extension/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Animal Island palette — warm, friendly, rounded aesthetic
        brand: {
          50: "#e6f9f7",
          100: "#b3ede7",
          200: "#80e1d7",
          300: "#4dd5c7",
          400: "#26cbb9",
          500: "#19c8b9", // primary
          600: "#14a89c",
          700: "#0f887f",
          800: "#0a6862",
          900: "#054845",
        },
        ink: {
          50: "#f5f0eb",
          100: "#e8ddd2",
          200: "#d4c5b5",
          300: "#b8a590",
          400: "#9c8770",
          500: "#8b7e6a", // secondary text
          600: "#6b5e4e",
          700: "#5c4e3d", // primary text
          800: "#3d3227",
          900: "#2a2219",
        },
        cream: {
          50: "#fefdfb",
          100: "#faf8f5", // page bg
          200: "#f5f0e8",
          300: "#ede5d8",
        },
        danger: {
          50: "#fef5f4",
          100: "#fde0dd",
          200: "#f9bdb7",
          500: "#e8837a",
          600: "#d95c52",
          700: "#c0392b",
        },
        warning: {
          50: "#fef9ee",
          100: "#fdf0d0",
          200: "#f9df96",
          500: "#f0c060",
          600: "#d9a040",
          700: "#b07820",
        },
        success: {
          50: "#f2faf3",
          100: "#daf0dc",
          200: "#a8dfac",
          500: "#7bc67e",
          600: "#5ea861",
          700: "#3d8240",
        },
      },
      fontFamily: {
        sans: [
          '"Nunito"',
          '"Noto Sans SC"',
          '"Zen Maru Gothic"',
          "-apple-system",
          "BlinkMacSystemFont",
          "sans-serif",
        ],
      },
      borderRadius: {
        sm: "8px",
        DEFAULT: "12px",
        md: "16px",
        lg: "20px",
        xl: "24px",
        "2xl": "32px",
      },
      boxShadow: {
        soft: "0 2px 8px rgba(92, 78, 61, 0.08)",
        card: "0 4px 16px rgba(92, 78, 61, 0.06)",
        raised: "0 8px 24px rgba(92, 78, 61, 0.10)",
      },
    },
  },
  plugins: [],
};
