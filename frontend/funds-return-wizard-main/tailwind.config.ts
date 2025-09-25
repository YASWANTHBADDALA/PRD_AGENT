import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        background: "rgb(var(--bg))",
        foreground: "rgb(var(--fg))",
        muted: "rgb(var(--muted))",
        primary: "rgb(var(--primary))",
        success: "rgb(var(--success))",
        warning: "rgb(var(--warning))",
        card: "rgb(var(--card))",
        "card-border": "rgb(var(--card-border))",
      },
      boxShadow: {
        elevated:
          "0 8px 20px rgba(15, 23, 42, 0.08), 0 2px 6px rgba(15, 23, 42, 0.06)",
      },
      borderRadius: {
        xl: "0.9rem",
      },
      keyframes: {
        "fade-in": {
          from: { opacity: "0", transform: "translateY(4px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        "fade-in": "fade-in 320ms ease-out both",
      },
    },
  },
  plugins: [],
} satisfies Config;
