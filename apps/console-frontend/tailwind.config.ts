import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        app: "var(--bg-app)",
        surface: "var(--bg-surface)",
        surface2: "var(--bg-surface-2)",
        surface3: "var(--bg-surface-3)",
        topbar: "var(--bg-topbar)",
        topbarHover: "var(--bg-topbar-hover)",
        border: "var(--border)",
        borderStrong: "var(--border-strong)",
        divider: "var(--divider)",
        text: "var(--text)",
        textSecondary: "var(--text-secondary)",
        textMuted: "var(--text-muted)",
        textDisabled: "var(--text-disabled)",
        link: "var(--text-link)",
        primary: "var(--primary)",
        primaryHover: "var(--primary-hover)",
        primaryText: "var(--primary-text)",
        accent: "var(--accent)",
        success: "var(--success)",
        warning: "var(--warning)",
        error: "var(--error)",
        info: "var(--info)",
        focus: "var(--focus)",
      },
      fontFamily: {
        display: ["Bricolage Grotesque", "Hanken Grotesk", "system-ui", "sans-serif"],
        sans: ["Hanken Grotesk", "Helvetica Neue", "Arial", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "ui-monospace", "Menlo", "monospace"],
      },
      borderRadius: {
        DEFAULT: "6px",
        lg: "10px",
        xl: "14px",
      },
      fontSize: {
        base: "14px",
      },
      boxShadow: {
        card: "0 1px 2px rgba(8,12,20,0.04), 0 4px 16px -8px rgba(8,12,20,0.12)",
        soft: "0 8px 30px -12px rgba(8,12,20,0.25)",
        glowPrimary: "0 10px 34px -12px rgba(255,140,26,0.5)",
        glowAccent: "0 10px 34px -12px rgba(47,217,224,0.45)",
        ring: "0 0 0 1px var(--border)",
      },
      backgroundImage: {
        "primary-grad": "linear-gradient(160deg, var(--primary), var(--primary-hover))",
        "duotone-grad": "linear-gradient(120deg, var(--primary), var(--accent))",
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(10px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "fade-in": {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        "scale-in": {
          "0%": { opacity: "0", transform: "scale(0.97)" },
          "100%": { opacity: "1", transform: "scale(1)" },
        },
        "pulse-glow": {
          "0%,100%": { opacity: "1", boxShadow: "0 0 0 0 currentColor" },
          "50%": { opacity: "0.7", boxShadow: "0 0 0 4px transparent" },
        },
        shimmer: {
          "100%": { transform: "translateX(100%)" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.5s cubic-bezier(0.22,1,0.36,1) both",
        "fade-in": "fade-in 0.4s ease both",
        "scale-in": "scale-in 0.22s cubic-bezier(0.22,1,0.36,1) both",
        "pulse-glow": "pulse-glow 2s ease-in-out infinite",
        shimmer: "shimmer 1.6s infinite",
      },
    },
  },
  plugins: [],
};

export default config;
