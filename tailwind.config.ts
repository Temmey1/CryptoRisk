import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ["'Syne'", "sans-serif"],
        mono: ["'Space Mono'", "monospace"],
        body: ["'DM Sans'", "sans-serif"],
      },
      colors: {
        bg: {
          base: "#080C14",
          card: "#0D1320",
          elevated: "#111927",
          border: "#1A2438",
        },
        accent: {
          cyan: "#00E5FF",
          green: "#00FF94",
          red: "#FF3D5C",
          amber: "#FFB547",
          purple: "#8B5CF6",
        },
        risk: {
          low: "#00FF94",
          medium: "#FFB547",
          high: "#FF3D5C",
        },
      },
      backgroundImage: {
        "grid-pattern":
          "linear-gradient(rgba(0,229,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(0,229,255,0.03) 1px, transparent 1px)",
        "glow-cyan": "radial-gradient(ellipse at center, rgba(0,229,255,0.15) 0%, transparent 70%)",
        "glow-green": "radial-gradient(ellipse at center, rgba(0,255,148,0.15) 0%, transparent 70%)",
      },
      backgroundSize: {
        grid: "40px 40px",
      },
      animation: {
        "pulse-slow": "pulse 3s ease-in-out infinite",
        "fade-in": "fadeIn 0.5s ease-out forwards",
        "slide-up": "slideUp 0.4s ease-out forwards",
        shimmer: "shimmer 2s infinite",
      },
      keyframes: {
        fadeIn: {
          from: { opacity: "0" },
          to: { opacity: "1" },
        },
        slideUp: {
          from: { opacity: "0", transform: "translateY(12px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
      },
      boxShadow: {
        "glow-cyan": "0 0 20px rgba(0,229,255,0.2)",
        "glow-green": "0 0 20px rgba(0,255,148,0.2)",
        "glow-red": "0 0 20px rgba(255,61,92,0.2)",
        card: "0 4px 24px rgba(0,0,0,0.4)",
      },
    },
  },
  plugins: [],
};

export default config;
