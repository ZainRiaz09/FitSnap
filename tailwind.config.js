import forms from "@tailwindcss/forms";

/** Tokens live in `src/index.css` as `--lm-*` RGB triplets so they stay themeable. */
const withOpacity = (variable) => `rgb(var(${variable}) / <alpha-value>)`;

/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        canvas: withOpacity("--lm-bg"),
        subtle: withOpacity("--lm-bg-subtle"),
        muted: withOpacity("--lm-bg-muted"),
        surface: withOpacity("--lm-surface"),
        inverse: withOpacity("--lm-inverse"),
        line: withOpacity("--lm-border"),
        "line-strong": withOpacity("--lm-border-strong"),
        brand: {
          DEFAULT: withOpacity("--lm-brand"),
          strong: withOpacity("--lm-brand-strong"),
          soft: withOpacity("--lm-brand-soft"),
        },
        accent: {
          DEFAULT: withOpacity("--lm-accent"),
          soft: withOpacity("--lm-accent-soft"),
        },
        success: {
          DEFAULT: withOpacity("--lm-success"),
          soft: withOpacity("--lm-success-soft"),
        },
        warning: {
          DEFAULT: withOpacity("--lm-warning"),
          soft: withOpacity("--lm-warning-soft"),
        },
        danger: {
          DEFAULT: withOpacity("--lm-danger"),
          soft: withOpacity("--lm-danger-soft"),
        },
        // Legacy token kept so any stray reference still resolves to the new palette.
        secondaryBrown: withOpacity("--lm-text-secondary"),
      },
      textColor: {
        primary: withOpacity("--lm-text"),
        secondary: withOpacity("--lm-text-secondary"),
        muted: withOpacity("--lm-text-muted"),
        "on-inverse": withOpacity("--lm-text-inverse"),
      },
      backgroundColor: {
        primary: withOpacity("--lm-bg"),
      },
      borderColor: {
        DEFAULT: withOpacity("--lm-border"),
      },
      ringColor: {
        DEFAULT: withOpacity("--lm-ring"),
      },
      fontFamily: {
        sans: ['"DM Sans"', "ui-sans-serif", "system-ui", "-apple-system", "Segoe UI", "sans-serif"],
        display: ['"Playfair Display"', "Georgia", "serif"],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      fontSize: {
        "2xs": ["0.6875rem", { lineHeight: "1rem" }],
      },
      borderRadius: {
        xs: "0.25rem",
        sm: "0.375rem",
        DEFAULT: "0.5rem",
        md: "0.625rem",
        lg: "0.75rem",
        xl: "1rem",
        "2xl": "1.25rem",
        "3xl": "1.75rem",
      },
      boxShadow: {
        xs: "var(--lm-shadow-xs)",
        sm: "var(--lm-shadow-sm)",
        DEFAULT: "var(--lm-shadow-sm)",
        md: "var(--lm-shadow-md)",
        lg: "var(--lm-shadow-lg)",
        xl: "var(--lm-shadow-xl)",
        brand: "var(--lm-shadow-brand)",
        none: "none",
      },
      transitionTimingFunction: {
        "out-expo": "cubic-bezier(0.22, 1, 0.36, 1)",
      },
      spacing: {
        header: "var(--lm-header-height)",
      },
      maxWidth: {
        prose: "68ch",
      },
      keyframes: {
        "fade-in": {
          from: { opacity: "0" },
          to: { opacity: "1" },
        },
        "fade-up": {
          from: { opacity: "0", transform: "translateY(12px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        "scale-in": {
          from: { opacity: "0", transform: "scale(0.97)" },
          to: { opacity: "1", transform: "scale(1)" },
        },
        "slide-in-right": {
          from: { transform: "translateX(100%)" },
          to: { transform: "translateX(0)" },
        },
        // Element is sized ~1/3 of its container, so it travels three heights.
        "sweep-y": {
          "0%": { transform: "translateY(-120%)" },
          "100%": { transform: "translateY(320%)" },
        },
        "pulse-soft": {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.45" },
        },
      },
      animation: {
        "fade-in": "fade-in 0.3s ease-out both",
        "fade-up": "fade-up 0.45s cubic-bezier(0.22, 1, 0.36, 1) both",
        "scale-in": "scale-in 0.2s cubic-bezier(0.22, 1, 0.36, 1) both",
        "slide-in-right": "slide-in-right 0.3s cubic-bezier(0.22, 1, 0.36, 1) both",
        "sweep-y": "sweep-y 2.2s cubic-bezier(0.4, 0, 0.2, 1) infinite",
        "pulse-soft": "pulse-soft 2s ease-in-out infinite",
      },
    },
  },
  plugins: [forms({ strategy: "class" })],
};
