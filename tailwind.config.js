/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        ivory: {
          50: '#FDFCFA',
          100: '#FAF8F5',
          200: '#F3EFE8',
          300: '#E6DFD3',
        },
        forest: {
          50: '#EEF4F0',
          100: '#D6E4DB',
          200: '#B0CCB9',
          500: '#2E5B45',
          600: '#264D39',
          700: '#1B3B2B',
          800: '#142D21',
          900: '#0E2017',
        },
        teal: {
          50: '#EEF6F6',
          100: '#D4E8E7',
          500: '#3A7D79',
          600: '#2A6F6B',
          700: '#205754',
        },
        sand: {
          100: '#F7F1E5',
          200: '#EADCC2',
          400: '#D6B98C',
          500: '#C8A46B',
          600: '#A98349',
        },
        ink: {
          900: '#1C2520',
          700: '#39463F',
          500: '#526059',
          400: '#728079',
        },
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 8px 30px rgba(27, 59, 43, 0.06)',
        card: '0 4px 20px rgba(27, 59, 43, 0.05)',
      },
    },
  },
  plugins: [],
};
