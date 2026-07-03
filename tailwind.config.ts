import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "#0a0e27",
        "background-secondary": "#0f1533",
        surface: "#151b3d",
        "surface-highlight": "#1e254a",
        border: "#293158",
        purple: "#A78BFA",
        blue: "#38BDF8",
        green: "#4ADE80",
        amber: "#FBBF24",
        red: "#F87171",
        text: {
          main: "#ffffff",
          muted: "#9ca3af"
        },
        status: {
          rise: "#4ADE80",
          fall: "#F87171"
        }
      },
      fontFamily: {
        display: ['var(--font-fraunces)'],
        sans: ['var(--font-manrope)'],
        mono: ['var(--font-jetbrains-mono)'],
      }
    },
  },
  plugins: [],
};
export default config;
