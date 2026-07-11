import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          50: "#eef4fb",
          100: "#d9e8f7",
          700: "#143a66",
          800: "#0f2d52",
          900: "#0a1d36",
        },
        signal: {
          yellow: "#f5c84b",
          amber: "#e5a90a",
        },
        sea: {
          500: "#1597a5",
          600: "#0f7480",
        },
      },
      boxShadow: {
        app: "0 22px 70px rgba(10, 29, 54, 0.16)",
      },
    },
  },
  plugins: [],
};

export default config;
