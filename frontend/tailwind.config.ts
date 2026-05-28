// frontend/tailwind.config.ts
import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      // ─── Brand Colors ──────────────────────────────────
      colors: {
        // Primary backgrounds
        background: {
          DEFAULT: "#0A0A0A",
          secondary: "#111111",
          tertiary: "#1A1A1A",
          card: "#141414",
        },
        // Text
        foreground: {
          DEFAULT: "#FFFFFF",
          secondary: "#A1A1AA",
          muted: "#71717A",
          subtle: "#52525B",
        },
        // Brand accent - Gold
        accent: {
          DEFAULT: "#FFD700",
          hover: "#FFC200",
          muted: "#B8960C",
          foreground: "#0A0A0A",
        },
        // Borders
        border: {
          DEFAULT: "#27272A",
          hover: "#3F3F46",
          active: "#52525B",
        },
        // Status
        success: {
          DEFAULT: "#22C55E",
          foreground: "#0A0A0A",
          bg: "#052E16",
        },
        danger: {
          DEFAULT: "#EF4444",
          foreground: "#FFFFFF",
          bg: "#2D0A0A",
        },
        warning: {
          DEFAULT: "#F59E0B",
          foreground: "#0A0A0A",
          bg: "#2D1F00",
        },
        info: {
          DEFAULT: "#3B82F6",
          foreground: "#FFFFFF",
          bg: "#0A1628",
        },
        // Product badges
        badge: {
          new: { bg: "#052E16", text: "#22C55E" },
          sale: { bg: "#2D0A0A", text: "#EF4444" },
          hot: { bg: "#2D1F00", text: "#F59E0B" },
          featured: { bg: "#0A1628", text: "#3B82F6" },
        },
      },

      // ─── Typography ────────────────────────────────────
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "monospace"],
      },
      fontSize: {
        "2xs": ["0.625rem", { lineHeight: "1rem" }],
        xs: ["0.75rem", { lineHeight: "1rem" }],
        sm: ["0.875rem", { lineHeight: "1.25rem" }],
        base: ["1rem", { lineHeight: "1.5rem" }],
        lg: ["1.125rem", { lineHeight: "1.75rem" }],
        xl: ["1.25rem", { lineHeight: "1.75rem" }],
        "2xl": ["1.5rem", { lineHeight: "2rem" }],
        "3xl": ["1.875rem", { lineHeight: "2.25rem" }],
        "4xl": ["2.25rem", { lineHeight: "2.5rem" }],
        "5xl": ["3rem", { lineHeight: "1" }],
        "6xl": ["3.75rem", { lineHeight: "1" }],
      },

      // ─── Spacing ───────────────────────────────────────
      spacing: {
        "18": "4.5rem",
        "88": "22rem",
        "128": "32rem",
      },

      // ─── Border Radius ─────────────────────────────────
      borderRadius: {
        sm: "0.25rem",
        md: "0.375rem",
        lg: "0.5rem",
        xl: "0.75rem",
        "2xl": "1rem",
        "3xl": "1.5rem",
      },

      // ─── Shadows ───────────────────────────────────────
      boxShadow: {
        "glow-gold": "0 0 20px rgba(255, 215, 0, 0.3)",
        "glow-gold-sm": "0 0 10px rgba(255, 215, 0, 0.2)",
        "card": "0 4px 24px rgba(0, 0, 0, 0.5)",
        "card-hover": "0 8px 40px rgba(0, 0, 0, 0.7)",
        "inner-top": "inset 0 1px 0 rgba(255, 255, 255, 0.05)",
      },

      // ─── Animations ────────────────────────────────────
      keyframes: {
        "fade-in": {
          from: { opacity: "0" },
          to: { opacity: "1" },
        },
        "fade-in-up": {
          from: { opacity: "0", transform: "translateY(16px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        "slide-in-right": {
          from: { transform: "translateX(100%)" },
          to: { transform: "translateX(0)" },
        },
        "slide-in-left": {
          from: { transform: "translateX(-100%)" },
          to: { transform: "translateX(0)" },
        },
        "scale-in": {
          from: { opacity: "0", transform: "scale(0.95)" },
          to: { opacity: "1", transform: "scale(1)" },
        },
        shimmer: {
          from: { backgroundPosition: "-200% 0" },
          to: { backgroundPosition: "200% 0" },
        },
        pulse: {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.5" },
        },
        "bounce-subtle": {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-4px)" },
        },
      },
      animation: {
        "fade-in": "fade-in 0.2s ease-out",
        "fade-in-up": "fade-in-up 0.3s ease-out",
        "slide-in-right": "slide-in-right 0.3s ease-out",
        "slide-in-left": "slide-in-left 0.3s ease-out",
        "scale-in": "scale-in 0.2s ease-out",
        shimmer: "shimmer 2s linear infinite",
        "pulse-slow": "pulse 3s ease-in-out infinite",
        "bounce-subtle": "bounce-subtle 2s ease-in-out infinite",
      },

      // ─── Background ────────────────────────────────────
      backgroundImage: {
        "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
        "gradient-dark":
          "linear-gradient(180deg, #0A0A0A 0%, #111111 100%)",
        "shimmer-gradient":
          "linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.05) 50%, transparent 100%)",
        "gold-gradient":
          "linear-gradient(135deg, #FFD700 0%, #FFA500 100%)",
        "card-gradient":
          "linear-gradient(180deg, #1A1A1A 0%, #111111 100%)",
      },

      // ─── Screen Sizes ──────────────────────────────────
      screens: {
        xs: "475px",
        sm: "640px",
        md: "768px",
        lg: "1024px",
        xl: "1280px",
        "2xl": "1536px",
      },

      // ─── Z Index ───────────────────────────────────────
      zIndex: {
        "60": "60",
        "70": "70",
        "80": "80",
        "90": "90",
        "100": "100",
      },
    },
  },
  plugins: [
    require("tailwindcss-animate"),
  ],
};

export default config;