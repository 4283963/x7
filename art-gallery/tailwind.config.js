/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        gallery: {
          50: '#faf9f7',
          100: '#f4f2ef',
          200: '#e7e3dd',
          300: '#d4cdc3',
          400: '#b8ada0',
          500: '#9c8f7f',
          600: '#827569',
          700: '#6b5f55',
          800: '#5a5048',
          900: '#4e4640',
          950: '#2a2623',
        },
        accent: {
          DEFAULT: '#c9a96e',
          light: '#dcc08d',
          dark: '#a88a4e',
        },
      },
      fontFamily: {
        serif: ['Georgia', 'Cambria', 'Times New Roman', 'serif'],
        sans: ['system-ui', '-apple-system', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
