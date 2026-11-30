/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        grape: '#2B1747',      // logo outline purple
        sun: '#FFC72C',        // logo yellow
        leaf: '#2F5D1E',       // "fresh drinks" green
        cream: '#FBF5EA',      // logo background
        berry: '#FF4D6D',
        dragon: '#FF2E9A',
        ocean: '#2EC4F1',
        ice: '#BDEBFF',
      },
      fontFamily: {
        display: ['"Bowlby One"', 'system-ui', 'sans-serif'],
        body: ['Nunito', 'system-ui', 'sans-serif'],
        hand: ['Caveat', 'cursive'],
      },
    },
  },
  plugins: [],
}
