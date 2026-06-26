import type { Config } from "tailwindcss";

// Color tokens map 1:1 to the CSS variables defined in app/globals.css.
// This keeps the exact palette from the original HotelPulse dashboard mockup
// while letting components use normal Tailwind utility classes.
const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        base: "var(--bg-base)",
        surface: "var(--bg-surface)",
        elevated: "var(--bg-elevated)",
        sidebar: "var(--bg-sidebar)",
        "sidebar-hover": "var(--bg-sidebar-hover)",
        "text-primary": "var(--text-primary)",
        "text-secondary": "var(--text-secondary)",
        "text-tertiary": "var(--text-tertiary)",
        "text-inverse": "var(--text-inverse)",
        border: "var(--border)",
        "border-subtle": "var(--border-subtle)",
        accent: "var(--accent)",
        "accent-light": "var(--accent-light)",
        "accent-hover": "var(--accent-hover)",
        excellent: "var(--excellent)",
        "excellent-bg": "var(--excellent-bg)",
        good: "var(--good)",
        "good-bg": "var(--good-bg)",
        warning: "var(--warning)",
        "warning-bg": "var(--warning-bg)",
        critical: "var(--critical)",
        "critical-bg": "var(--critical-bg)",
      },
      borderRadius: {
        sm: "var(--radius-sm)",
        md: "var(--radius-md)",
        lg: "var(--radius-lg)",
      },
      boxShadow: {
        sm: "var(--shadow-sm)",
        md: "var(--shadow-md)",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
      },
      transitionDuration: {
        DEFAULT: "180ms",
      },
      transitionTimingFunction: {
        DEFAULT: "cubic-bezier(0.22, 1, 0.36, 1)",
      },
      keyframes: {
        slideUp: {
          "0%": { transform: "translateY(16px)", opacity: "0" },
          "100%": { transform: "translateY(0)", opacity: "1" },
        },
        spin: {
          "0%": { transform: "rotate(0deg)" },
          "100%": { transform: "rotate(360deg)" },
        },
        pulse: {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.4" },
        },
      },
      animation: {
        slideUp: "slideUp 300ms cubic-bezier(0.22, 1, 0.36, 1)",
        spin: "spin 1s linear infinite",
        pulseSoft: "pulse 1.4s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
