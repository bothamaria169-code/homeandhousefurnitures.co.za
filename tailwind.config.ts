import type { Config } from "tailwindcss";
import animate from "tailwindcss-animate";

/**
 * Design tokens. `primary`, `danger` and `accent` are the brand colours.
 * The `-dark` shades exist for WCAG AA: white text on #FF6A00 is only 2.9:1,
 * so orange buttons carry dark `ink` text, and orange/red *text* on white uses
 * the darker shade.
 */
const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    container: { center: true, padding: { DEFAULT: "12px", lg: "24px" }, screens: { "2xl": "1440px" } },
    extend: {
      colors: {
        primary: { DEFAULT: "#FF6A00", dark: "#B34700", soft: "#FFF0E5" },
        danger: { DEFAULT: "#E63946", dark: "#C4202E", soft: "#FDECEE" },
        accent: { DEFAULT: "#FFD166", soft: "#FFF6DC" },
        success: { DEFAULT: "#0B7A4B", soft: "#E5F5EE" },
        surface: "#F7F7F7",
        ink: { DEFAULT: "#222222", muted: "#5F5F5F" },
        line: "#E4E4E4",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        display: ["var(--font-poppins)", "var(--font-inter)", "system-ui", "sans-serif"],
      },
      fontSize: { "2xs": ["11px", "14px"] },
      keyframes: {
        marquee: { to: { transform: "translateX(-50%)" } },
        shimmer: { to: { backgroundPosition: "-200% 0" } },
        hot: { "0%,100%": { transform: "scale(1)" }, "50%": { transform: "scale(1.08)" } },
      },
      animation: {
        marquee: "marquee 32s linear infinite",
        shimmer: "shimmer 1.6s linear infinite",
        hot: "hot 1.2s ease-in-out infinite",
      },
    },
  },
  plugins: [animate],
};
export default config;
