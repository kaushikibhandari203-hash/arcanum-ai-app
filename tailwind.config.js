/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          50: '#e8eaf0',
          100: '#c5c9d8',
          200: '#9ea4bd',
          300: '#7780a2',
          400: '#596489',
          500: '#3b4970',
          600: '#354269',
          700: '#2d395f',
          800: '#253055',
          900: '#1a2340',
          950: '#0f1525',
        },
        cream: {
          50: '#fefdfb',
          100: '#fdf9f0',
          200: '#faf3e0',
          300: '#f5e8c8',
          400: '#eed9aa',
          500: '#e6c88c',
          600: '#d4ad6a',
          700: '#b8904e',
          800: '#9a7540',
          900: '#7d5f36',
        },
        gold: {
          50: '#fdf9ef',
          100: '#faf0d5',
          200: '#f4dfaa',
          300: '#edca78',
          400: '#e5b44e',
          500: '#d4a034',
          600: '#b8832a',
          700: '#996625',
          800: '#7d5124',
          900: '#674321',
        },
      },
      fontFamily: {
        serif: ['Playfair Display', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      animation: {
        'fade-in': 'fadeIn 0.3s ease-out',
        'slide-in': 'slideIn 0.3s ease-out',
        'pulse-soft': 'pulseSoft 2s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideIn: {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        pulseSoft: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.6' },
        },
      },
    },
  },
  plugins: [],
};
