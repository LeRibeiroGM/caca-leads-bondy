/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: { poppins: ['Poppins', 'sans-serif'] },
      colors: {
        bondy: {
          primary: '#040090',
          secondary: '#2b27c1',
          accent: '#00f6ff',
          dark: '#363636',
          light: '#e4e4e4',
        },
      },
    },
  },
  plugins: [],
}
