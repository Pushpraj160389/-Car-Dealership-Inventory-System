/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#fff5f2',
          100: '#ffe8e3',
          200: '#ffd0c7',
          300: '#ffad9e',
          400: '#ff7e66',
          500: '#ff4d2e',
          600: '#e03416',
          700: '#b8240b',
          800: '#911704',
          900: '#6b0c00',
          950: '#3d0400',
        },
        onyx: {
          50: '#f6f6f7',
          100: '#ececed',
          200: '#d5d5d8',
          300: '#b0b1b6',
          400: '#83858c',
          500: '#62636a',
          600: '#4b4c52',
          700: '#3b3c41',
          800: '#222326',
          900: '#121214',
          950: '#0a0a0b',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'sans-serif'],
        display: ['Outfit', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
