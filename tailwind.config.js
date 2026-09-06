import designTokens from "./src/styles/designTokens.js";

/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./src/app/**/*.{js,ts,jsx,tsx}",
    "./src/components/**/*.{js,ts,jsx,tsx}",
    "./index.html",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: designTokens.colors,
      fontSize: designTokens.typography.sizes,
      fontFamily: designTokens.typography.fontFamilies,
      fontWeight: designTokens.typography.weights,
      lineHeight: designTokens.typography.lineHeights,
      letterSpacing: designTokens.typography.letterSpacing,
      spacing: designTokens.spacing,
      boxShadow: designTokens.shadows,
      borderRadius: designTokens.borderRadius,
      transitionDuration: designTokens.transitions.duration,
      transitionTimingFunction: designTokens.transitions.easing,
      zIndex: designTokens.zIndex,
      screens: {
        mobile: designTokens.breakpoints.mobile,
        tablet: designTokens.breakpoints.tablet,
        desktop: designTokens.breakpoints.desktop,
        wide: designTokens.breakpoints.wide,
        ultrawide: designTokens.breakpoints.ultrawide,
      },
    },
  },
  plugins: [],
};
