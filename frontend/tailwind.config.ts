import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: "#12131a",
        paper: "#fafaf9",
        accent: {
          DEFAULT: "#6366f1", // Modern vibrant Indigo
          dark: "#4f46e5",
          light: "#eef2ff",
        },
        ai: {
          cyan: "#06b6d4",
          violet: "#8b5cf6",
          emerald: "#10b981",
          rose: "#f43f5e",
          amber: "#f59e0b",
        },
        muted: "#6b7280",
        border: "#e5e7eb",
      },
      fontFamily: {
        display: ["var(--font-display)", "sans-serif"],
        body: ["var(--font-body)", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
      },
      maxWidth: {
        content: "72rem",
      },
      keyframes: {
        likePop: {
          "0%": { transform: "scale(1)" },
          "50%": { transform: "scale(1.35)" },
          "100%": { transform: "scale(1)" },
        },
        heartBurst: {
          "0%": { opacity: "0", transform: "scale(0.3) translateY(0)" },
          "50%": { opacity: "1", transform: "scale(1.4) translateY(-10px)" },
          "100%": { opacity: "0", transform: "scale(1.6) translateY(-30px)" },
        },
        pulseGlow: {
          "0%, 100%": { opacity: "0.4", transform: "scale(1)" },
          "50%": { opacity: "0.8", transform: "scale(1.05)" },
        },
      },
      animation: {
        "like-pop": "likePop 0.35s cubic-bezier(0.175, 0.885, 0.32, 1.275)",
        "heart-burst": "heartBurst 0.75s ease-out forwards",
        "pulse-glow": "pulseGlow 4s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
