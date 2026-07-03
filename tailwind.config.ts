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
        "surface-elevated": "#212b52",
        border: "#293158",
        "border-highlight": "#3d4a7a",
        gold: "#C9A24B",
        "gold-highlight": "#E8C56B",
        "gold-dim": "#A07830",
        "gold-muted": "#6B5020",
        purple: "#A78BFA",
        "purple-dark": "#7C3AED",
        blue: "#38BDF8",
        "blue-dark": "#0EA5E9",
        green: "#4ADE80",
        "green-dark": "#22C55E",
        amber: "#FBBF24",
        "amber-dark": "#F59E0B",
        red: "#F87171",
        "red-dark": "#EF4444",
        teal: "#2DD4BF",
        pink: "#F472B6",
        text: {
          main: "#ffffff",
          muted: "#9ca3af",
          dim: "#6B7280",
          gold: "#C9A24B",
        },
        status: {
          rise: "#4ADE80",
          fall: "#F87171",
          neutral: "#9ca3af",
          warning: "#FBBF24",
          info: "#38BDF8",
        },
      },
      fontFamily: {
        display: ["var(--font-fraunces)"],
        sans: ["var(--font-manrope)"],
        mono: ["var(--font-jetbrains-mono)"],
      },
      keyframes: {
        "fade-in": {
          "0%": { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "fade-in-scale": {
          "0%": { opacity: "0", transform: "scale(0.95)" },
          "100%": { opacity: "1", transform: "scale(1)" },
        },
        "slide-in-left": {
          "0%": { transform: "translateX(-16px)", opacity: "0" },
          "100%": { transform: "translateX(0)", opacity: "1" },
        },
        "slide-in-right": {
          "0%": { transform: "translateX(16px)", opacity: "0" },
          "100%": { transform: "translateX(0)", opacity: "1" },
        },
        "pulse-gold": {
          "0%, 100%": { boxShadow: "0 0 4px rgba(201,162,75,0.3)" },
          "50%": { boxShadow: "0 0 16px rgba(201,162,75,0.6)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        "spin-slow": {
          "0%": { transform: "rotate(0deg)" },
          "100%": { transform: "rotate(360deg)" },
        },
        "bounce-subtle": {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-4px)" },
        },
        "glow-pulse": {
          "0%, 100%": { opacity: "0.6" },
          "50%": { opacity: "1" },
        },
      },
      animation: {
        "fade-in": "fade-in 0.3s ease-out forwards",
        "fade-in-scale": "fade-in-scale 0.2s ease-out forwards",
        "slide-in-left": "slide-in-left 0.3s ease-out forwards",
        "slide-in-right": "slide-in-right 0.3s ease-out forwards",
        "pulse-gold": "pulse-gold 2s ease-in-out infinite",
        shimmer: "shimmer 2s linear infinite",
        "spin-slow": "spin-slow 8s linear infinite",
        "bounce-subtle": "bounce-subtle 2s ease-in-out infinite",
        "glow-pulse": "glow-pulse 2s ease-in-out infinite",
      },
      backdropBlur: {
        xs: "2px",
      },
      boxShadow: {
        "gold-sm": "0 0 8px rgba(201,162,75,0.25)",
        "gold-md": "0 0 16px rgba(201,162,75,0.35)",
        "gold-lg": "0 0 32px rgba(201,162,75,0.4)",
        "purple-glow": "0 0 16px rgba(167,139,250,0.35)",
        "blue-glow": "0 0 16px rgba(56,189,248,0.35)",
        "green-glow": "0 0 16px rgba(74,222,128,0.35)",
        premium:
          "0 4px 6px -1px rgba(0,0,0,0.4), 0 2px 4px -2px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.05)",
        card: "0 8px 32px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.05)",
      },
    },
  },
  plugins: [
    // scrollbar-hide plugin inline
    function ({ addUtilities }: { addUtilities: (u: Record<string, Record<string, string>>) => void }) {
      addUtilities({
        ".scrollbar-hide": {
          "-ms-overflow-style": "none",
          "scrollbar-width": "none",
        },
        ".scrollbar-hide::-webkit-scrollbar": {
          display: "none",
        },
        ".scrollbar-thin": {
          "scrollbar-width": "thin",
          "scrollbar-color": "#293158 transparent",
        },
      });
    },
  ],
};

export default config;
