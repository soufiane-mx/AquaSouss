/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#eef9fa',
          100: '#d4f0f2',
          200: '#aee0e5',
          500: '#108994',
          600: '#0d7c86',
          700: '#0a646c',
          800: '#084e55',
          900: '#063d43',
        },
        surface: {
          bg: '#f4f7f7',
          card: '#ffffff',
          border: '#e2e8ea',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
