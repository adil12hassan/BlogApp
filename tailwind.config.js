/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        surface: {
          DEFAULT: "#f0f6fa",
          soft: "#ffffff",
          dark: "#07182d",
          "dark-soft": "#0d233c",
        },
        ink: {
          DEFAULT: "#122c46",
          soft: "#405d75",
          muted: "#526b7f",
          dark: "#eaf5fc",
          "dark-soft": "#c4d9e8",
          "dark-muted": "#a1b9cc",
        },
        border: {
          DEFAULT: "#ccdfe9",
          dark: "#23425c",
        },
        accent: {
          DEFAULT: "#087d89",
          hover: "#066773",
          soft: "#e0f5f6",
          dark: "#59e1e8",
          "dark-hover": "#9bf2f3",
          "dark-soft": "rgba(89,225,232,0.12)",
        },
      },
      fontFamily: {
        sans: ['"Inter Variable"', "Inter", "system-ui", "sans-serif"],
      },
      boxShadow: {
        card: "0 1px 2px rgba(15,20,25,0.04), 0 8px 24px -8px rgba(15,20,25,0.08)",
        "card-dark":
          "0 1px 2px rgba(0,0,0,0.3), 0 8px 24px -8px rgba(0,0,0,0.5)",
      },
      maxWidth: {
        content: "1360px",
      },
      keyframes: {
        fadeUp: {
          "0%": { opacity: 0, transform: "translateY(16px)" },
          "100%": { opacity: 1, transform: "translateY(0)" },
        },
      },
      animation: {
        fadeUp: "fadeUp 0.6s ease-out both",
      },
    },
  },
  plugins: [],
};
