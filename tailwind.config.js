/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'wheel-orange': '#FF8800', // Hot wheels inspired orange
        'wheel-blue': '#0055AA',
        'dark-bg': '#121212',
        'card-bg': '#1E1E1E',
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
