import type { Config } from "tailwindcss";

const config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
  ],

  theme: {
    extend: {
      colors: {
        // Main background
        background: "#080808",

        // Dark grayscale surfaces
        surface: {
          950: "#050505",
          925: "#080808",
          900: "#0D0D0D",
          875: "#101010",
          850: "#141414",
          825: "#181818",
          800: "#1C1C1C",
          775: "#202020",
          750: "#242424",
          725: "#282828",
          700: "#2C2C2C",
          650: "#333333",
          600: "#3D3D3D",
        },

        // Card backgrounds and interaction states
        card: {
          DEFAULT: "#141414",
          subtle: "#101010",
          inset: "#0D0D0D",
          elevated: "#1C1C1C",
          raised: "#202020",
          hover: "#242424",
          active: "#282828",
          selected: "#2C2C2C",
          overlay: "#333333",
          disabled: "#181818",
        },

        // Borders and dividers
        border: {
          DEFAULT: "#303030",
          subtle: "#242424",
          strong: "#666666",
        },

        // Text colours
        foreground: {
          DEFAULT: "#FAFAFA",
          primary: "#FAFAFA",
          secondary: "#D4D4D4",
          muted: "#A3A3A3",
          disabled: "#737373",
          inverse: "#080808",
        },

        // Primary brand colour
        primary: {
          DEFAULT: "#FF800A",
          50: "#FFF5EB",
          100: "#FFE9D1",
          200: "#FFD2A3",
          300: "#FFB96E",
          400: "#FF9C40",
          500: "#FF800A",
          600: "#D96D09",
          700: "#B35907",
          800: "#8C4606",
          900: "#663304",
          950: "#331A02",
        },

        // Success – Green
        success: {
          DEFAULT: "#22C55E",
          50: "#F0FDF4",
          100: "#DCFCE7",
          200: "#BBF7D0",
          300: "#86EFAC",
          400: "#4ADE80",
          500: "#22C55E",
          600: "#16A34A",
          700: "#15803D",
          800: "#166534",
          900: "#14532D",
          950: "#052E16",
        },

        // Warning – Golden Orange
        warning: {
          DEFAULT: "#F59E0B",
          50: "#FFFBEB",
          100: "#FEF3C7",
          200: "#FDE68A",
          300: "#FCD34D",
          400: "#FBBF24",
          500: "#F59E0B",
          600: "#D97706",
          700: "#B45309",
          800: "#92400E",
          900: "#78350F",
          950: "#451A03",
        },

        // Error – Red
        error: {
          DEFAULT: "#EF4444",
          50: "#FEF2F2",
          100: "#FEE2E2",
          200: "#FECACA",
          300: "#FCA5A5",
          400: "#F87171",
          500: "#EF4444",
          600: "#DC2626",
          700: "#B91C1C",
          800: "#991B1B",
          900: "#7F1D1D",
          950: "#450A0A",
        },
      },
    },
  },

  plugins: [],
} satisfies Config;

export default config;