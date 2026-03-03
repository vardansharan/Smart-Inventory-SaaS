/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/app/**/*.{js,ts,jsx,tsx}",
    "./src/components/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        "pos-primary": "var(--pos-primary)",
        "pos-secondary": "var(--pos-secondary)",
        "pos-accent": "var(--pos-accent)",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "sans-serif"],
      },
    }
  },
  plugins: [],
};