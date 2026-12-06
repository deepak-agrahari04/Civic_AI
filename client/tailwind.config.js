/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        civic: {
          50: '#eef7f4',
          100: '#d5ebe4',
          200: '#add6ca',
          300: '#7abaa9',
          400: '#499b86',
          500: '#277e69',
          600: '#166855',
          700: '#0f5c4e',
          800: '#0d4a3f',
          900: '#0b3c33',
          950: '#05221d',
        },
        authority: {
          50: '#eff4fa',
          100: '#dce7f5',
          200: '#b8cfeb',
          600: '#1e4e87',
          700: '#163e6c',
          800: '#113054',
          900: '#0d2542',
        },
        admin: {
          700: '#232931',
          800: '#1b2027',
          900: '#13171c',
        },
      },
    },
  },
  plugins: [],
}
