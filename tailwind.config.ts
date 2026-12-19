import type { Config } from "tailwindcss";

/**
 * GIRSD design system — official institutional palette.
 * Oxford Blue dominant, Royal Gold sparingly for accents only.
 */
const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Primary — Oxford Navy
        navy: {
          DEFAULT: "var(--color-primary)",
          light: "var(--color-primary-light)",
          dark: "var(--color-primary-dark)",
        },
        // Secondary — Royal Gold (accents only)
        gold: {
          DEFAULT: "var(--color-accent)",
          light: "var(--color-accent-light)",
          dark: "var(--color-accent-dark)",
        },
        // Neutrals & Semantic
        cream: "var(--color-bg)",
        surface: "var(--color-surface)",
        platinum: "#D8DADF",
        ink: "var(--color-text)",
        muted: "var(--color-text-muted)",
        line: "var(--color-border)",
        success: "var(--color-success)",
        warning: "var(--color-warning)",
        error: "var(--color-error)",
      },
      maxWidth: {
        "4xl": "min(92vw, 1200px)",
        "5xl": "min(92vw, 1360px)",
        "6xl": "min(94vw, 1480px)",
        "7xl": "min(95vw, 1680px)",
      },
      fontFamily: {
        display: ["'Playfair Display'", "Georgia", "serif"],
        body: ["Inter", "system-ui", "sans-serif"],
      },
      boxShadow: {
        // Soft institutional shadows (no heavy drops)
        card: "0 1px 2px rgba(11,31,58,0.04), 0 4px 12px rgba(11,31,58,0.05)",
        "card-hover": "0 6px 18px rgba(11,31,58,0.09)",
      },
      keyframes: {
        fadeUp: {
          "0%": { opacity: "0", transform: "translateY(24px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        marquee: {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" },
        },
        shimmer: {
          "0%, 100%": { opacity: "0.85" },
          "50%": { opacity: "1" },
        },
        loaderbar: {
          "0%": { transform: "translateX(-100%)" },
          "100%": { transform: "translateX(300%)" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-14px)" },
        },
        // Home hero slideshow — slow cinematic drift on the active slide image.
        heroKenBurns: {
          "0%": { transform: "scale(1.02)" },
          "100%": { transform: "scale(1.12)" },
        },
        // Timer line beneath the active service tab. Its duration is set
        // inline so it always matches the slideshow interval.
        heroProgress: {
          "0%": { transform: "scaleX(0)" },
          "100%": { transform: "scaleX(1)" },
        },
      },
      animation: {
        fadeUp: "fadeUp 0.8s ease-out both",
        marquee: "marquee 30s linear infinite",
        shimmer: "shimmer 4s ease-in-out infinite",
        loaderbar: "loaderbar 1.1s ease-in-out infinite",
        float: "float 7s ease-in-out infinite",
        heroKenBurns: "heroKenBurns 11s ease-out both",
        heroProgress: "heroProgress 9s linear both",
      },
    },
  },
  plugins: [],
};
export default config;
