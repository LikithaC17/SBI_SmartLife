/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        sbi: {
          light: '#e0f2fe',
          DEFAULT: '#0054a6',
          dark: '#003366',
          accent: '#ff9933', // Saffron touch for secondary accent
          teal: '#0d9488',
        }
      },
      fontFamily: {
        sans: ['Outfit', 'Inter', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
