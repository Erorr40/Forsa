/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: "#0B0B0F",
          soft:    "#202027",
          card:    "#17171D",
          border:  "#2A2A32",
        },
        brand: {
          DEFAULT: "#E51D3B",
          hover:   "#FF2D4A",
        },
        content: {
          DEFAULT: "#F5F5F7",
          muted:   "#A1A1AA",
        },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
      },
      boxShadow: {
        card:      "0 4px 24px rgba(0,0,0,0.55)",
        "glow-sm": "0 0 24px rgba(229,29,59,0.18)",
        glow:      "0 0 0 1px rgba(229,29,59,0.5), 0 8px 32px rgba(229,29,59,0.22)",
      },
      borderRadius: {
        xl2: "1.25rem",
      },
      keyframes: {
        fadeIn: {
          "0%":   { opacity: "0", transform: "translateY(10px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        scaleIn: {
          "0%":   { opacity: "0", transform: "scale(0.96)" },
          "100%": { opacity: "1", transform: "scale(1)" },
        },
        backdropFade: {
          "0%":   { opacity: "0" },
          "100%": { opacity: "1" },
        },
        modalPop: {
          "0%":   { opacity: "0", transform: "scale(0.84) translateY(18px)" },
          "65%":  { opacity: "1", transform: "scale(1.02) translateY(-2px)" },
          "100%": { opacity: "1", transform: "scale(1) translateY(0)" },
        },
        slideUpFade: {
          "0%":   { opacity: "0", transform: "translateY(18px) scale(0.98)" },
          "100%": { opacity: "1", transform: "translateY(0) scale(1)" },
        },
        floatSlow: {
          "0%, 100%": { transform: "translateY(0px) rotate(-28deg)" },
          "50%":      { transform: "translateY(-10px) rotate(-26deg)" },
        },
        pulseGlow: {
          "0%, 100%": { opacity: "0.75", transform: "scale(1)" },
          "50%":      { opacity: "1", transform: "scale(1.06)" },
        },
      },
      animation: {
        fadeIn:       "fadeIn 0.4s ease-out",
        scaleIn:      "scaleIn 0.22s ease-out",
        backdropFade: "backdropFade 0.22s ease-out",
        modalPop:     "modalPop 0.36s cubic-bezier(0.16, 1, 0.3, 1)",
        slideUpFade:  "slideUpFade 0.5s cubic-bezier(0.16, 1, 0.3, 1) both",
        floatSlow:    "floatSlow 7s ease-in-out infinite",
        pulseGlow:    "pulseGlow 5s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};
