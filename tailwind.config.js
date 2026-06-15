/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
    },
    extend: {
      colors: {
        charcoal: {
          DEFAULT: '#1A1A2E',
          light: '#2A2A3E',
          lighter: '#3A3A4E',
        },
        gold: {
          DEFAULT: '#D4A574',
          light: '#E4B584',
          dark: '#C49564',
        },
        ivory: {
          DEFAULT: '#F5F0EB',
          dark: '#E5E0DB',
        },
        emerald: {
          DEFAULT: '#2D6A4F',
          light: '#3D7A5F',
        },
        danger: '#E74C3C',
        warning: '#F39C12',
      },
      fontFamily: {
        display: ['Playfair Display', 'serif'],
        body: ['DM Sans', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
